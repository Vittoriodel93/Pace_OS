#include <gio/gio.h>
#include <atomic>
#include <map>
#include <memory>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

namespace {
constexpr char BUS[]="org.paceos.Files1", PATH[]="/org/paceos/Files1", IFACE[]="org.paceos.Files1";
GDBusConnection *bus=nullptr;
GMainLoop *loop=nullptr;
std::mutex stateMutex, monitorMutex;
struct Job {
 std::mutex mutex;
 std::string id,state="queued",message;
 guint done=0,total=0;
 GCancellable *cancel=g_cancellable_new();
 ~Job(){g_object_unref(cancel);}
};
struct JobSnapshot { std::string id,state,message; guint done=0,total=0; };\nvoid emit(const char *sig,GVariant *v);\nstruct ByteProgress { std::shared_ptr<Job> job; std::string name; };\nvoid reportBytes(goffset current,goffset total,gpointer data){auto *p=static_cast<ByteProgress*>(data);emit("JobBytesProgress",g_variant_new("(stts)",p->job->id.c_str(),static_cast<guint64>(current>0?current:0),static_cast<guint64>(total>0?total:0),p->name.c_str()));}
JobSnapshot snapshotJob(const std::shared_ptr<Job>&j){
 std::lock_guard<std::mutex> lock(j->mutex);
 return {j->id,j->state,j->message,j->done,j->total};
}
void setJobState(const std::shared_ptr<Job>&j,const char *state,const std::string &message=""){
 std::lock_guard<std::mutex> lock(j->mutex);
 j->state=state;j->message=message;
}
guint completedItems(const std::shared_ptr<Job>&j){
 std::lock_guard<std::mutex> lock(j->mutex);
 return j->done;
}
bool jobIsRunning(const std::shared_ptr<Job>&j){
 std::lock_guard<std::mutex> lock(j->mutex);
 return j->state=="running";
}
void advanceJob(const std::shared_ptr<Job>&j){
 std::lock_guard<std::mutex> lock(j->mutex);
 ++j->done;
}
std::map<std::string,std::shared_ptr<Job>> jobs;
std::map<std::string,GFileMonitor*> monitors;
struct Call { GDBusMethodInvocation *inv; std::string method,a,b; std::vector<std::string> uris; };
void fail(GDBusMethodInvocation *i,const char *code,const std::string &m){std::string n=std::string(IFACE)+".Error."+code;g_dbus_method_invocation_return_dbus_error(i,n.c_str(),m.c_str());}
bool validUri(const std::string &s,GError **e){
 if(s.empty()||s.find_first_of("\r\n\t ")!=std::string::npos){g_set_error_literal(e,G_IO_ERROR,G_IO_ERROR_INVALID_ARGUMENT,"URI vuoto o non valido");return false;}
 GUri *u=g_uri_parse(s.c_str(),G_URI_FLAGS_NONE,e);if(!u)return false;
 const char *scheme=g_uri_get_scheme(u);const char *user=g_uri_get_userinfo(u);
 bool ok=scheme&&(g_str_equal(scheme,"file")||g_str_equal(scheme,"smb")||g_str_equal(scheme,"nfs")||g_str_equal(scheme,"dav")||g_str_equal(scheme,"davs")||g_str_equal(scheme,"trash"));
 if(!ok||user){g_uri_unref(u);g_set_error_literal(e,G_IO_ERROR,G_IO_ERROR_INVALID_ARGUMENT,"Schema non supportato o credenziali nell'URI");return false;}
 g_uri_unref(u);return true;
}
bool validName(const std::string &s){return !s.empty()&&s!="."&&s!=".."&&s.find('/')==std::string::npos&&s.find('\\')==std::string::npos&&s.find('\0')==std::string::npos;}
void emit(const char *sig,GVariant *v){if(bus)g_dbus_connection_emit_signal(bus,nullptr,PATH,IFACE,sig,v,nullptr);}
void changed(GFileMonitor*,GFile*,GFile*,GFileMonitorEvent,gpointer p){emit("DirectoryChanged",g_variant_new("(s)",static_cast<std::string*>(p)->c_str()));}
void monitorDir(GFile *f,const std::string &uri){
 std::lock_guard<std::mutex> l(monitorMutex);if(monitors.count(uri))return;
 GError *e=nullptr;auto *m=g_file_monitor_directory(f,G_FILE_MONITOR_WATCH_MOVES,nullptr,&e);if(!m){g_clear_error(&e);return;}
 auto *s=new std::string(uri);g_signal_connect_data(m,"changed",G_CALLBACK(changed),s,[](gpointer p,GClosure*){delete static_cast<std::string*>(p);},G_CONNECT_DEFAULT);monitors.emplace(uri,m);
}
void addInfo(GVariantBuilder *b,GFileInfo *i,GFile *f){
 gchar *u=g_file_get_uri(f);const char *n=g_file_info_get_name(i),*d=g_file_info_get_display_name(i);
 g_variant_builder_add(b,"{sv}","uri",g_variant_new_string(u?u:""));g_variant_builder_add(b,"{sv}","name",g_variant_new_string(n?n:""));g_variant_builder_add(b,"{sv}","display_name",g_variant_new_string(d?d:""));
 const char *t=g_file_info_get_file_type(i)==G_FILE_TYPE_DIRECTORY?"directory":g_file_info_get_file_type(i)==G_FILE_TYPE_SYMBOLIC_LINK?"symlink":g_file_info_get_file_type(i)==G_FILE_TYPE_REGULAR?"file":"other";
 g_variant_builder_add(b,"{sv}","item_type",g_variant_new_string(t));g_variant_builder_add(b,"{sv}","size",g_variant_new_uint64(g_file_info_get_size(i)));g_variant_builder_add(b,"{sv}","hidden",g_variant_new_boolean(g_file_info_get_is_hidden(i)));g_variant_builder_add(b,"{sv}","is_symlink",g_variant_new_boolean(g_file_info_get_is_symlink(i)));g_variant_builder_add(b,"{sv}","can_read",g_variant_new_boolean(g_file_info_get_attribute_boolean(i,G_FILE_ATTRIBUTE_ACCESS_CAN_READ)));g_variant_builder_add(b,"{sv}","can_write",g_variant_new_boolean(g_file_info_get_attribute_boolean(i,G_FILE_ATTRIBUTE_ACCESS_CAN_WRITE)));g_free(u);
}
void returnUri(GDBusMethodInvocation *i,GFile *f){gchar *u=g_file_get_uri(f);g_dbus_method_invocation_return_value(i,g_variant_new("(s)",u?u:""));g_free(u);}
void finishJob(const std::shared_ptr<Job>&j,const char *state,const std::string &message="",const char *errorName=""){
 JobSnapshot snapshot;
 {
  std::lock_guard<std::mutex> lock(j->mutex);
  j->state=state;j->message=message;
  snapshot={j->id,j->state,j->message,j->done,j->total};
 }
 emit("JobFinished",g_variant_new("(ssss)",snapshot.id.c_str(),snapshot.state.c_str(),errorName,message.c_str()));
}
bool copyRecursive(GFile *source,GFile *target,GCancellable *cancel,GError **error,const std::shared_ptr<Job>&job){
 GFileInfo *info=g_file_query_info(source,"standard::type",G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS,cancel,error);
 if(!info)return false;
 GFileType type=g_file_info_get_file_type(info);g_object_unref(info);
 if(type!=G_FILE_TYPE_DIRECTORY){gchar *base=g_file_get_basename(source);ByteProgress progress{job,base?base:""};gboolean ok=g_file_copy(source,target,G_FILE_COPY_NOFOLLOW_SYMLINKS,cancel,reportBytes,&progress,error);g_free(base);return ok;}
 if(!g_file_make_directory(target,cancel,error))return false;
 GFileEnumerator *en=g_file_enumerate_children(source,"standard::name,standard::type",G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS,cancel,error);
 if(!en)return false;
 bool ok=true;
 while(GFileInfo *childInfo=g_file_enumerator_next_file(en,cancel,error)){
  const char *name=g_file_info_get_name(childInfo);GFile *from=g_file_get_child(source,name);GFile *to=g_file_get_child(target,name);
  ok=copyRecursive(from,to,cancel,error,job);g_object_unref(from);g_object_unref(to);g_object_unref(childInfo);
  if(!ok)break;
 }
 if(error&&*error)ok=false;
 g_object_unref(en);return ok;
}
bool destinationIsDirectory(GFile *destination,GError **error){
 GFileInfo *info=g_file_query_info(destination,"standard::type",G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS,nullptr,error);
 if(!info)return false;
 const bool isDirectory=g_file_info_get_file_type(info)==G_FILE_TYPE_DIRECTORY;
 g_object_unref(info);
 if(!isDirectory)g_set_error_literal(error,G_IO_ERROR,G_IO_ERROR_NOT_DIRECTORY,"La destinazione deve essere una directory.");
 return isDirectory;
}
bool directoryTransferWouldNest(GFile *source,GFile *destination,GCancellable *cancel,GError **error){
 GFileInfo *info=g_file_query_info(source,"standard::type",G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS,cancel,error);
 if(!info)return false;
 const bool isDirectory=g_file_info_get_file_type(info)==G_FILE_TYPE_DIRECTORY;
 g_object_unref(info);
 return isDirectory&&(g_file_equal(source,destination)||g_file_has_prefix(destination,source));
}
void runTransfer(std::shared_ptr<Job> j,std::vector<std::string> src,std::string dst,std::string op){
 setJobState(j,"running");GFile *dest=dst.empty()?nullptr:g_file_new_for_uri(dst.c_str());
 for(const auto &s:src){
  if(g_cancellable_is_cancelled(j->cancel)){finishJob(j,"cancelled","Operazione annullata; eventuali elementi già completati restano validi.");break;}
  GError *e=nullptr;GFile *f=g_file_new_for_uri(s.c_str());gboolean ok=FALSE;
  if(op=="trash")ok=g_file_trash(f,j->cancel,&e);
  else {gchar *base=g_file_get_basename(f);GFile *target=g_file_get_child(dest,base?base:"");g_free(base);
   if(directoryTransferWouldNest(f,dest,j->cancel,&e)){
    g_set_error_literal(&e,G_IO_ERROR,G_IO_ERROR_INVALID_ARGUMENT,"Operazione rifiutata: la destinazione è la cartella sorgente o una sua discendente.");
   }else if(!e&&g_file_query_exists(target,nullptr))g_set_error_literal(&e,G_IO_ERROR,G_IO_ERROR_EXISTS,"Destinazione già esistente: nessuna sovrascrittura eseguita.");
   else if(!e){gchar *name=g_file_get_basename(f);ByteProgress progress{j,name?name:""};ok=op=="copy"?copyRecursive(f,target,j->cancel,&e,j):g_file_move(f,target,G_FILE_COPY_NOFOLLOW_SYMLINKS,j->cancel,reportBytes,&progress,&e);g_free(name);}
   g_object_unref(target);
  }
  gchar *base=g_file_get_basename(f);g_object_unref(f);
  if(!ok){std::string msg=e?e->message:"Operazione non riuscita";g_clear_error(&e);g_free(base);finishJob(j,completedItems(j)?"partial":"failed",msg,"org.paceos.Files1.Error.Io");if(dest)g_object_unref(dest);return;}
  advanceJob(j);const auto snapshot=snapshotJob(j);emit("JobProgress",g_variant_new("(suus)",snapshot.id.c_str(),snapshot.done,snapshot.total,base?base:""));g_free(base);
 }
 if(dest)g_object_unref(dest);
 if(jobIsRunning(j))finishJob(j,"completed");
}
void method(GDBusConnection*,const gchar*,const gchar*,const gchar*,const gchar*m,GVariant *p,GDBusMethodInvocation*i,gpointer){
 if(g_str_equal(m,"ListDirectory")){
  const gchar *u,*tok;guint size;g_variant_get(p,"(&s&su)",&u,&tok,&size);GError *e=nullptr;if(!validUri(u,&e)){fail(i,"InvalidUri",e->message);g_clear_error(&e);return;}
  GFile *f=g_file_new_for_uri(u);monitorDir(f,u);GFileEnumerator *en=g_file_enumerate_children(f,"standard::name,standard::display-name,standard::type,standard::size,standard::is-hidden,standard::is-symlink,access::can-read,access::can-write",G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS,nullptr,&e);
  if(!en){fail(i,"Io",e?e->message:"Directory non leggibile");g_clear_error(&e);g_object_unref(f);return;}
  guint64 off=tok&&*tok?g_ascii_strtoull(tok,nullptr,10):0,idx=0;guint n=0;bool more=false;GVariantBuilder arr;g_variant_builder_init(&arr,G_VARIANT_TYPE("aa{sv}"));
  while(auto *info=g_file_enumerator_next_file(en,nullptr,&e)){if(idx++<off){g_object_unref(info);continue;}if(n>=MIN(size?size:100,500u)){more=true;g_object_unref(info);break;}GFile *child=g_file_get_child(f,g_file_info_get_name(info));GVariantBuilder b;g_variant_builder_init(&b,G_VARIANT_TYPE_VARDICT);addInfo(&b,info,child);g_variant_builder_add_value(&arr,g_variant_builder_end(&b));g_object_unref(child);g_object_unref(info);++n;}
  if(e){fail(i,"Io",e->message);g_clear_error(&e);g_variant_builder_clear(&arr);}else{char next[32]={};if(more)g_snprintf(next,sizeof(next),"%" G_GUINT64_FORMAT,off+n);g_dbus_method_invocation_return_value(i,g_variant_new("(aa{sv}s)",&arr,next));}
  g_object_unref(en);g_object_unref(f);return;
 }
 if(g_str_equal(m,"GetItemInfo")){
  const gchar *u;g_variant_get(p,"(&s)",&u);GError *e=nullptr;if(!validUri(u,&e)){fail(i,"InvalidUri",e->message);g_clear_error(&e);return;}GFile *f=g_file_new_for_uri(u);GFileInfo *info=g_file_query_info(f,"standard::name,standard::display-name,standard::type,standard::size,standard::is-hidden,standard::is-symlink,access::can-read,access::can-write",G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS,nullptr,&e);
  if(!info){fail(i,"Io",e?e->message:"Metadati non disponibili");g_clear_error(&e);}else{GVariantBuilder b;g_variant_builder_init(&b,G_VARIANT_TYPE_VARDICT);addInfo(&b,info,f);g_dbus_method_invocation_return_value(i,g_variant_new("(a{sv})",&b));g_object_unref(info);}g_object_unref(f);return;
 }
 if(g_str_equal(m,"CreateDirectory")||g_str_equal(m,"CreateEmptyFile")||g_str_equal(m,"RenameItem")){
  const gchar *a,*b;g_variant_get(p,"(&s&s)",&a,&b);if(!validName(b)){fail(i,"InvalidName","Nome non valido.");return;}GError *e=nullptr;GFile *f=g_file_new_for_uri(a),*target=nullptr;gboolean ok=FALSE;
  if(g_str_equal(m,"RenameItem")){GFile *parent=g_file_get_parent(f);if(parent)target=g_file_get_child(parent,b);if(target&&!g_file_query_exists(target,nullptr))ok=g_file_move(f,target,G_FILE_COPY_NOFOLLOW_SYMLINKS,nullptr,nullptr,nullptr,&e);else g_set_error_literal(&e,G_IO_ERROR,G_IO_ERROR_EXISTS,"Il nome di destinazione esiste già.");if(parent)g_object_unref(parent);}
  else {target=g_file_get_child(f,b);if(g_file_query_exists(target,nullptr))g_set_error_literal(&e,G_IO_ERROR,G_IO_ERROR_EXISTS,"Il nome esiste già.");else if(g_str_equal(m,"CreateDirectory"))ok=g_file_make_directory(target,nullptr,&e);else{GFileOutputStream *out=g_file_create(target,G_FILE_CREATE_NONE,nullptr,&e);ok=out!=nullptr;if(out)g_object_unref(out);}}
  if(ok)returnUri(i,target);else fail(i,e&&g_error_matches(e,G_IO_ERROR,G_IO_ERROR_EXISTS)?"NameConflict":"Io",e?e->message:"Operazione fallita");g_clear_error(&e);if(target)g_object_unref(target);g_object_unref(f);return;
 }
 if(g_str_equal(m,"StartCopy")||g_str_equal(m,"StartMove")||g_str_equal(m,"StartTrash")){
  GVariantIter *it;const gchar *s,*dst="";if(g_str_equal(m,"StartTrash"))g_variant_get(p,"(as)",&it);else g_variant_get(p,"(as&s)",&it,&dst);
  std::vector<std::string> uris;while(g_variant_iter_next(it,"&s",&s)){GError *e=nullptr;if(!validUri(s,&e)){fail(i,"InvalidUri",e->message);g_clear_error(&e);g_variant_iter_free(it);return;}uris.emplace_back(s);}g_variant_iter_free(it);
  if(uris.empty()){fail(i,"InvalidName","Selezione vuota.");return;}if(!g_str_equal(m,"StartTrash")){
   GError *e=nullptr;
   if(!validUri(dst,&e)){fail(i,"InvalidUri",e->message);g_clear_error(&e);return;}
   GFile *destination=g_file_new_for_uri(dst);
   if(!destinationIsDirectory(destination,&e)){fail(i,"InvalidDestination",e?e->message:"La destinazione non è una directory.");g_clear_error(&e);g_object_unref(destination);return;}
   for(const auto &uri:uris){
    GFile *source=g_file_new_for_uri(uri);
    const bool nested=directoryTransferWouldNest(source,destination,nullptr,&e);
    g_object_unref(source);
    if(e||nested){fail(i,"InvalidDestination",e?e->message:"Operazione rifiutata: la destinazione è la cartella sorgente o una sua discendente.");g_clear_error(&e);g_object_unref(destination);return;}
   }
   g_object_unref(destination);
  }
  auto j=std::make_shared<Job>();gchar *jobId=g_uuid_string_random();j->id=jobId?jobId:"";g_free(jobId);j->total=uris.size();{std::lock_guard<std::mutex> l(stateMutex);jobs[j->id]=j;}g_dbus_method_invocation_return_value(i,g_variant_new("(s)",j->id.c_str()));std::string op=g_str_equal(m,"StartCopy")?"copy":g_str_equal(m,"StartMove")?"move":"trash";std::thread(runTransfer,j,std::move(uris),dst,op).detach();return;
 }
 if(g_str_equal(m,"GetJobStatus")||g_str_equal(m,"CancelJob")){
  const gchar *id;g_variant_get(p,"(&s)",&id);std::shared_ptr<Job> j;{std::lock_guard<std::mutex> l(stateMutex);auto x=jobs.find(id);if(x!=jobs.end())j=x->second;}if(!j){fail(i,"NotFound","Job non trovato.");return;}
  if(g_str_equal(m,"CancelJob")){g_cancellable_cancel(j->cancel);g_dbus_method_invocation_return_value(i,nullptr);}else{const auto snapshot=snapshotJob(j);GVariantBuilder b;g_variant_builder_init(&b,G_VARIANT_TYPE_VARDICT);g_variant_builder_add(&b,"{sv}","state",g_variant_new_string(snapshot.state.c_str()));g_variant_builder_add(&b,"{sv}","completed",g_variant_new_uint32(snapshot.done));g_variant_builder_add(&b,"{sv}","total",g_variant_new_uint32(snapshot.total));g_variant_builder_add(&b,"{sv}","message",g_variant_new_string(snapshot.message.c_str()));g_dbus_method_invocation_return_value(i,g_variant_new("(a{sv})",&b));}return;
 }
 if(g_str_equal(m,"ListMounts")){
  GVolumeMonitor *vm=g_volume_monitor_get();GList *mounts=g_volume_monitor_get_mounts(vm);GVariantBuilder arr;g_variant_builder_init(&arr,G_VARIANT_TYPE("aa{sv}"));
  for(GList *x=mounts;x;x=x->next){GMount *mount=G_MOUNT(x->data);GFile *root=g_mount_get_root(mount);gchar *uri=g_file_get_uri(root);gchar *name=g_mount_get_name(mount);GVariantBuilder b;g_variant_builder_init(&b,G_VARIANT_TYPE_VARDICT);g_variant_builder_add(&b,"{sv}","name",g_variant_new_string(name?name:""));g_variant_builder_add(&b,"{sv}","uri",g_variant_new_string(uri?uri:""));g_variant_builder_add(&b,"{sv}","can_unmount",g_variant_new_boolean(g_mount_can_unmount(mount)));g_variant_builder_add_value(&arr,g_variant_builder_end(&b));g_free(uri);g_free(name);g_object_unref(root);g_object_unref(mount);}
  g_list_free(mounts);g_object_unref(vm);g_dbus_method_invocation_return_value(i,g_variant_new("(aa{sv})",&arr));return;
 }
 if(g_str_equal(m,"RestoreTrashItem")){
  const gchar *u;g_variant_get(p,"(&s)",&u);GError *e=nullptr;GFile *trash=g_file_new_for_uri(u);GFileInfo *info=g_file_query_info(trash,"trash::orig-path",G_FILE_QUERY_INFO_NONE,nullptr,&e);const char *original=info?g_file_info_get_attribute_byte_string(info,"trash::orig-path"):nullptr;
  if(!original||!*original){fail(i,"NotFound",e?e->message:"Percorso originale non disponibile per il ripristino.");g_clear_error(&e);}else{GFile *dest=g_file_new_for_path(original);if(g_file_query_exists(dest,nullptr))fail(i,"NameConflict","Il percorso originale è occupato: ripristino annullato senza sovrascrivere.");else if(g_file_move(trash,dest,G_FILE_COPY_NOFOLLOW_SYMLINKS,nullptr,nullptr,nullptr,&e))returnUri(i,dest);else fail(i,"Io",e?e->message:"Ripristino non riuscito.");g_clear_error(&e);g_object_unref(dest);}if(info)g_object_unref(info);g_object_unref(trash);return;
 }
 fail(i,"UnsupportedOperation","Metodo non supportato.");
}
GVariant *prop(GDBusConnection*,const gchar*,const gchar*,const gchar*,const gchar*p,GError **e,gpointer){if(g_str_equal(p,"ApiVersion"))return g_variant_new_uint32(1);if(g_str_equal(p,"ServiceReady"))return g_variant_new_boolean(TRUE);g_set_error(e,G_IO_ERROR,G_IO_ERROR_NOT_FOUND,"Proprietà sconosciuta");return nullptr;}
const GDBusInterfaceVTable vt={method,prop,nullptr,{nullptr}};
const char xml[]=R"(<node><interface name="org.paceos.Files1"><property name="ApiVersion" type="u" access="read"/><property name="ServiceReady" type="b" access="read"/>
<method name="ListDirectory"><arg type="s" direction="in"/><arg type="s" direction="in"/><arg type="u" direction="in"/><arg type="aa{sv}" direction="out"/><arg type="s" direction="out"/></method>
<method name="GetItemInfo"><arg type="s" direction="in"/><arg type="a{sv}" direction="out"/></method>
<method name="CreateDirectory"><arg type="s" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="out"/></method><method name="CreateEmptyFile"><arg type="s" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="out"/></method><method name="RenameItem"><arg type="s" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="out"/></method>
<method name="StartCopy"><arg type="as" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="out"/></method><method name="StartMove"><arg type="as" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="out"/></method><method name="StartTrash"><arg type="as" direction="in"/><arg type="s" direction="out"/></method><method name="GetJobStatus"><arg type="s" direction="in"/><arg type="a{sv}" direction="out"/></method><method name="CancelJob"><arg type="s" direction="in"/></method><method name="RestoreTrashItem"><arg type="s" direction="in"/><arg type="s" direction="out"/></method><method name="ListMounts"><arg type="aa{sv}" direction="out"/></method>
<signal name="DirectoryChanged"><arg type="s"/></signal><signal name="JobProgress"><arg type="s"/><arg type="u"/><arg type="u"/><arg type="s"/></signal><signal name="JobBytesProgress"><arg type="s"/><arg type="t"/><arg type="t"/><arg type="s"/></signal><signal name="JobFinished"><arg type="s"/><arg type="s"/><arg type="s"/><arg type="s"/></signal></interface></node>)";
}
int main(){GError *e=nullptr;auto *node=g_dbus_node_info_new_for_xml(xml,&e);if(!node){g_printerr("%s\n",e->message);g_clear_error(&e);return 1;}bus=g_bus_get_sync(G_BUS_TYPE_SESSION,nullptr,&e);if(!bus){g_printerr("%s\n",e->message);g_clear_error(&e);g_dbus_node_info_unref(node);return 1;}guint reg=g_dbus_connection_register_object(bus,PATH,node->interfaces[0],&vt,nullptr,nullptr,&e);if(!reg){g_printerr("%s\n",e->message);g_clear_error(&e);g_object_unref(bus);g_dbus_node_info_unref(node);return 1;}guint owner=g_bus_own_name_on_connection(bus,BUS,G_BUS_NAME_OWNER_FLAGS_NONE,nullptr,nullptr,nullptr,nullptr);loop=g_main_loop_new(nullptr,FALSE);g_print("Pace Files1 service ready\n");g_main_loop_run(loop);g_bus_unown_name(owner);g_dbus_connection_unregister_object(bus,reg);g_object_unref(bus);g_dbus_node_info_unref(node);g_main_loop_unref(loop);return 0;}
