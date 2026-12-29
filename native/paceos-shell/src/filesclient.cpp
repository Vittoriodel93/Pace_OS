#include "filesclient.h"
#include <QDBusConnection>
#include <QDBusInterface>
#include <QDBusPendingCallWatcher>
#include <QDBusPendingReply>
#include <QDir>
#include <QUrl>
namespace { constexpr auto S="org.paceos.Files1",P="/org/paceos/Files1",I="org.paceos.Files1"; }
FilesClient::FilesClient(QObject *parent):QObject(parent){
 auto bus=QDBusConnection::sessionBus();
 bus.connect(S,P,I,"DirectoryChanged",this,SLOT(deleteLater())); // replaced below with typed signal subscriptions
 bus.connect(S,P,I,"JobProgress",this,[this](const QString&id,uint done,uint total,const QString&name){emit jobProgress(id,done,total,name);});
 bus.connect(S,P,I,"JobFinished",this,[this](const QString&id,const QString&state,const QString&err,const QString&msg){emit jobFinished(id,state,msg.isEmpty()?err:msg);});
 bus.connect(S,P,I,"DirectoryChanged",this,[this](const QString&uri){emit directoryChanged(uri);});
}
QString FilesClient::homeUri()const{return QUrl::fromLocalFile(QDir::homePath()).toString(QUrl::FullyEncoded);}
bool FilesClient::available(QString *why)const{if(!QDBusConnection::sessionBus().isConnected()){if(why)*why="Bus D-Bus non disponibile.";return false;}QDBusInterface x(S,P,I,QDBusConnection::sessionBus());if(!x.isValid()){if(why)*why="Pace Files1 non è disponibile.";return false;}return true;}
void FilesClient::listDirectory(const QString&u,const QString&t,uint n){QString e;if(!available(&e)){emit requestFailed("ListDirectory",e);return;}QDBusInterface x(S,P,I,QDBusConnection::sessionBus());auto*w=new QDBusPendingCallWatcher(x.asyncCall("ListDirectory",u,t,n),this);connect(w,&QDBusPendingCallWatcher::finished,this,[this](QDBusPendingCallWatcher*z){QDBusPendingReply<QVariantList,QString>r=*z;if(r.isError())emit requestFailed("ListDirectory",r.error().message());else emit directoryListed(r.argumentAt<0>(),r.argumentAt<1>());z->deleteLater();});}
void FilesClient::getItemInfo(const QString&u){QString e;if(!available(&e)){emit requestFailed("GetItemInfo",e);return;}QDBusInterface x(S,P,I,QDBusConnection::sessionBus());auto*w=new QDBusPendingCallWatcher(x.asyncCall("GetItemInfo",u),this);connect(w,&QDBusPendingCallWatcher::finished,this,[this](QDBusPendingCallWatcher*z){QDBusPendingReply<QVariantMap>r=*z;if(r.isError())emit requestFailed("GetItemInfo",r.error().message());else emit itemInfoReady(r.value());z->deleteLater();});}
void FilesClient::callStringResult(const QString&m,const QVariantList&a){QString e;if(!available(&e)){emit requestFailed(m,e);return;}QDBusInterface x(S,P,I,QDBusConnection::sessionBus());auto*w=new QDBusPendingCallWatcher(x.asyncCallWithArgumentList(m,a),this);connect(w,&QDBusPendingCallWatcher::finished,this,[this,m](QDBusPendingCallWatcher*z){QDBusPendingReply<QString>r=*z;if(r.isError())emit requestFailed(m,r.error().message());else emit operationFinished(m,r.value());z->deleteLater();});}
void FilesClient::createDirectory(const QString&p,const QString&n){callStringResult("CreateDirectory",{p,n});}
void FilesClient::createEmptyFile(const QString&p,const QString&n){callStringResult("CreateEmptyFile",{p,n});}
void FilesClient::renameItem(const QString&u,const QString&n){callStringResult("RenameItem",{u,n});}
void FilesClient::startCopy(const QStringList&s,const QString&d){callStringResult("StartCopy",{s,d});}
void FilesClient::startMove(const QStringList&s,const QString&d){callStringResult("StartMove",{s,d});}
void FilesClient::startTrash(const QStringList&s){callStringResult("StartTrash",{s});}
void FilesClient::restoreTrashItem(const QString&u){callStringResult("RestoreTrashItem",{u});}
void FilesClient::cancelJob(const QString&id){QString e;if(!available(&e)){emit requestFailed("CancelJob",e);return;}QDBusInterface x(S,P,I,QDBusConnection::sessionBus());auto*w=new QDBusPendingCallWatcher(x.asyncCall("CancelJob",id),this);connect(w,&QDBusPendingCallWatcher::finished,this,[this](QDBusPendingCallWatcher*z){QDBusPendingReply<>r=*z;if(r.isError())emit requestFailed("CancelJob",r.error().message());else emit operationFinished("CancelJob","Richiesta di annullamento inviata");z->deleteLater();});}
void FilesClient::listMounts(){QString e;if(!available(&e)){emit requestFailed("ListMounts",e);return;}QDBusInterface x(S,P,I,QDBusConnection::sessionBus());auto*w=new QDBusPendingCallWatcher(x.asyncCall("ListMounts"),this);connect(w,&QDBusPendingCallWatcher::finished,this,[this](QDBusPendingCallWatcher*z){QDBusPendingReply<QVariantList>r=*z;if(r.isError())emit requestFailed("ListMounts",r.error().message());else emit mountsListed(r.value());z->deleteLater();});}
