#include <gio/gio.h>

#include <cerrno>
#include <cstdlib>
#include <memory>
#include <string>
#include <thread>

namespace {
constexpr const char *kBusName = "org.paceos.Files1";
constexpr const char *kObjectPath = "/org/paceos/Files1";
constexpr const char *kInterface = "org.paceos.Files1";
constexpr guint kDefaultPageSize = 100;
constexpr guint kMaxPageSize = 500;

const char *kIntrospectionXml = R"XML(
<node>
  <interface name="org.paceos.Files1">
    <property name="ApiVersion" type="u" access="read"/>
    <property name="ServiceReady" type="b" access="read"/>
    <method name="ListDirectory">
      <arg name="uri" type="s" direction="in"/>
      <arg name="page_token" type="s" direction="in"/>
      <arg name="page_size" type="u" direction="in"/>
      <arg name="entries" type="aa{sv}" direction="out"/>
      <arg name="next_page_token" type="s" direction="out"/>
    </method>
    <method name="GetItemInfo">
      <arg name="uri" type="s" direction="in"/>
      <arg name="info" type="a{sv}" direction="out"/>
    </method>
  </interface>
</node>)XML";

struct Request {
    GDBusMethodInvocation *invocation;
    std::string uri;
    std::string pageToken;
    guint pageSize = kDefaultPageSize;
    bool list = false;
};

void returnError(GDBusMethodInvocation *invocation, const char *code,
                 const char *message) {
    const std::string name = std::string(kInterface) + ".Error." + code;
    g_dbus_method_invocation_return_dbus_error(invocation, name.c_str(), message);
}

bool parseResourceUri(const std::string &value, GError **error) {
    if (value.empty() || value.find_first_of("\r\n\t ") != std::string::npos) {
        g_set_error_literal(error, G_IO_ERROR, G_IO_ERROR_INVALID_ARGUMENT,
                            "URI vuoto o contenente spazi di controllo");
        return false;
    }
    GError *parseError = nullptr;
    GUri *uri = g_uri_parse(value.c_str(), G_URI_FLAGS_NONE, &parseError);
    if (!uri) {
        g_propagate_error(error, parseError);
        return false;
    }
    const char *scheme = g_uri_get_scheme(uri);
    const char *user = g_uri_get_userinfo(uri);
    const bool supported = scheme &&
        (g_str_equal(scheme, "file") || g_str_equal(scheme, "smb") ||
         g_str_equal(scheme, "nfs") || g_str_equal(scheme, "dav") ||
         g_str_equal(scheme, "davs"));
    if (!supported || user) {
        g_uri_unref(uri);
        g_set_error_literal(error, G_IO_ERROR, G_IO_ERROR_INVALID_ARGUMENT,
                            user ? "Credenziali incorporate nell'URI non consentite"
                                 : "Schema URI non supportato");
        return false;
    }
    if (g_str_equal(scheme, "file")) {
        const char *host = g_uri_get_host(uri);
        if (host && *host && !g_str_equal(host, "localhost")) {
            g_uri_unref(uri);
            g_set_error_literal(error, G_IO_ERROR, G_IO_ERROR_INVALID_ARGUMENT,
                                "URI file con host remoto non consentito");
            return false;
        }
    }
    g_uri_unref(uri);
    return true;
}

const char *itemType(GFileType type) {
    switch (type) {
    case G_FILE_TYPE_DIRECTORY: return "directory";
    case G_FILE_TYPE_REGULAR: return "file";
    case G_FILE_TYPE_SYMBOLIC_LINK: return "symlink";
    default: return "other";
    }
}

void addInfo(GVariantBuilder *builder, GFileInfo *info, GFile *file) {
    gchar *uri = g_file_get_uri(file);
    const char *name = g_file_info_get_name(info);
    const char *display = g_file_info_get_display_name(info);
    g_variant_builder_add(builder, "{sv}", "uri", g_variant_new_string(uri ? uri : ""));
    g_variant_builder_add(builder, "{sv}", "name", g_variant_new_string(name ? name : ""));
    g_variant_builder_add(builder, "{sv}", "display_name", g_variant_new_string(display ? display : ""));
    g_variant_builder_add(builder, "{sv}", "item_type", g_variant_new_string(itemType(g_file_info_get_file_type(info))));
    g_variant_builder_add(builder, "{sv}", "size", g_variant_new_uint64(g_file_info_get_size(info)));
    g_variant_builder_add(builder, "{sv}", "modified_unix", g_variant_new_uint64(g_file_info_get_attribute_uint64(info, G_FILE_ATTRIBUTE_TIME_MODIFIED)));
    g_variant_builder_add(builder, "{sv}", "hidden", g_variant_new_boolean(g_file_info_get_is_hidden(info)));
    g_variant_builder_add(builder, "{sv}", "is_symlink", g_variant_new_boolean(g_file_info_get_is_symlink(info)));
    g_variant_builder_add(builder, "{sv}", "can_read", g_variant_new_boolean(g_file_info_get_attribute_boolean(info, G_FILE_ATTRIBUTE_ACCESS_CAN_READ)));
    g_variant_builder_add(builder, "{sv}", "can_write", g_variant_new_boolean(g_file_info_get_attribute_boolean(info, G_FILE_ATTRIBUTE_ACCESS_CAN_WRITE)));
    g_free(uri);
}

void processRequest(std::unique_ptr<Request> request) {
    GError *error = nullptr;
    if (!parseResourceUri(request->uri, &error)) {
        returnError(request->invocation, "InvalidUri", error ? error->message : "URI non valido");
        g_clear_error(&error);
        g_object_unref(request->invocation);
        return;
    }

    GFile *file = g_file_new_for_uri(request->uri.c_str());
    if (!request->list) {
        GFileInfo *info = g_file_query_info(
            file,
            "standard::name,standard::display-name,standard::type,standard::size,"
            "standard::is-hidden,standard::is-symlink,time::modified,access::can-read,access::can-write",
            G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS, nullptr, &error);
        if (!info) {
            returnError(request->invocation, "Io", error ? error->message : "Impossibile leggere i metadati");
            g_clear_error(&error);
        } else {
            GVariantBuilder builder;
            g_variant_builder_init(&builder, G_VARIANT_TYPE_VARDICT);
            addInfo(&builder, info, file);
            g_dbus_method_invocation_return_value(request->invocation,
                g_variant_new("(a{sv})", &builder));
            g_object_unref(info);
        }
        g_object_unref(file);
        g_object_unref(request->invocation);
        return;
    }

    guint64 offset = 0;
    if (!request->pageToken.empty()) {
        char *end = nullptr;
        errno = 0;
        const auto parsed = g_ascii_strtoull(request->pageToken.c_str(), &end, 10);
        if (errno || !end || *end) {
            returnError(request->invocation, "InvalidUri", "Token di paginazione non valido");
            g_object_unref(file);
            g_object_unref(request->invocation);
            return;
        }
        offset = parsed;
    }

    GFileEnumerator *enumerator = g_file_enumerate_children(
        file,
        "standard::name,standard::display-name,standard::type,standard::size,"
        "standard::is-hidden,standard::is-symlink,time::modified,access::can-read,access::can-write",
        G_FILE_QUERY_INFO_NOFOLLOW_SYMLINKS, nullptr, &error);
    if (!enumerator) {
        returnError(request->invocation, "Io", error ? error->message : "Impossibile elencare la directory");
        g_clear_error(&error);
        g_object_unref(file);
        g_object_unref(request->invocation);
        return;
    }

    GVariantBuilder entries;
    g_variant_builder_init(&entries, G_VARIANT_TYPE("aa{sv}"));
    guint64 index = 0;
    guint added = 0;
    bool hasMore = false;
    while (true) {
        GFileInfo *childInfo = g_file_enumerator_next_file(enumerator, nullptr, &error);
        if (!childInfo) {
            if (error) {
                returnError(request->invocation, "Io", error->message);
                g_clear_error(&error);
                g_variant_builder_clear(&entries);
                g_object_unref(enumerator);
                g_object_unref(file);
                g_object_unref(request->invocation);
                return;
            }
            break;
        }
        if (index++ < offset) {
            g_object_unref(childInfo);
            continue;
        }
        if (added >= request->pageSize) {
            hasMore = true;
            g_object_unref(childInfo);
            break;
        }
        const char *childName = g_file_info_get_name(childInfo);
        GFile *child = g_file_get_child(file, childName ? childName : "");
        GVariantBuilder item;
        g_variant_builder_init(&item, G_VARIANT_TYPE_VARDICT);
        addInfo(&item, childInfo, child);
        g_variant_builder_add_value(&entries, g_variant_builder_end(&item));
        ++added;
        g_object_unref(child);
        g_object_unref(childInfo);
    }

    gchar nextToken[32] = {};
    if (hasMore)
        g_snprintf(nextToken, sizeof(nextToken), "%" G_GUINT64_FORMAT, offset + added);

    g_dbus_method_invocation_return_value(request->invocation,
        g_variant_new("(aa{sv}s)", &entries, nextToken));
    g_object_unref(enumerator);
    g_object_unref(file);
    g_object_unref(request->invocation);
}

void methodCall(GDBusConnection *, const gchar *, const gchar *, const gchar *,
                const gchar *method, GVariant *parameters,
                GDBusMethodInvocation *invocation, gpointer) {
    auto request = std::make_unique<Request>();
    request->invocation = G_DBUS_METHOD_INVOCATION(g_object_ref(invocation));
    if (g_str_equal(method, "ListDirectory")) {
        const gchar *uri = nullptr;
        const gchar *token = nullptr;
        guint pageSize = 0;
        g_variant_get(parameters, "(&s&su)", &uri, &token, &pageSize);
        if (pageSize == 0) pageSize = kDefaultPageSize;
        if (pageSize > kMaxPageSize) {
            returnError(invocation, "InvalidUri", "page_size supera il limite di 500");
            g_object_unref(request->invocation);
            return;
        }
        request->uri = uri;
        request->pageToken = token;
        request->pageSize = pageSize;
        request->list = true;
    } else if (g_str_equal(method, "GetItemInfo")) {
        const gchar *uri = nullptr;
        g_variant_get(parameters, "(&s)", &uri);
        request->uri = uri;
    } else {
        returnError(invocation, "UnsupportedOperation", "Metodo non disponibile in questa versione read-only");
        g_object_unref(request->invocation);
        return;
    }
    std::thread(processRequest, std::move(request)).detach();
}

GVariant *getProperty(GDBusConnection *, const gchar *, const gchar *,
                      const gchar *, const gchar *property, GError **error, gpointer) {
    if (g_str_equal(property, "ApiVersion"))
        return g_variant_new_uint32(1);
    if (g_str_equal(property, "ServiceReady"))
        return g_variant_new_boolean(TRUE);
    g_set_error(error, G_IO_ERROR, G_IO_ERROR_NOT_FOUND, "Proprietà sconosciuta: %s", property);
    return nullptr;
}

const GDBusInterfaceVTable kVTable = { methodCall, nullptr, getProperty, { nullptr } };

} // namespace

int main(int argc, char **argv) {
    GError *error = nullptr;
    GDBusNodeInfo *node = g_dbus_node_info_new_for_xml(kIntrospectionXml, &error);
    if (!node) {
        g_printerr("Pace Files: introspezione D-Bus non valida: %s\n", error->message);
        g_clear_error(&error);
        return EXIT_FAILURE;
    }

    GDBusConnection *connection = g_bus_get_sync(G_BUS_TYPE_SESSION, nullptr, &error);
    if (!connection) {
        g_printerr("Pace Files: bus di sessione non disponibile: %s\n", error->message);
        g_clear_error(&error);
        g_dbus_node_info_unref(node);
        return EXIT_FAILURE;
    }

    const guint registration = g_dbus_connection_register_object(
        connection, kObjectPath, node->interfaces[0], &kVTable, nullptr, nullptr, &error);
    if (registration == 0) {
        g_printerr("Pace Files: registrazione D-Bus fallita: %s\n", error->message);
        g_clear_error(&error);
        g_object_unref(connection);
        g_dbus_node_info_unref(node);
        return EXIT_FAILURE;
    }

    const guint owner = g_bus_own_name_on_connection(
        connection, kBusName, G_BUS_NAME_OWNER_FLAGS_NONE, nullptr, nullptr, nullptr, nullptr);
    g_print("Pace Files: servizio read-only disponibile su %s\n", kBusName);

    GMainLoop *loop = g_main_loop_new(nullptr, FALSE);
    g_main_loop_run(loop);

    g_main_loop_unref(loop);
    g_bus_unown_name(owner);
    g_dbus_connection_unregister_object(connection, registration);
    g_object_unref(connection);
    g_dbus_node_info_unref(node);
    return EXIT_SUCCESS;
}
