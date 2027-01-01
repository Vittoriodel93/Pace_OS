#include <gio/gio.h>
#include <algorithm>
#include <cctype>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <map>
#include <sstream>
#include <string>
#include <vector>

namespace fs = std::filesystem;
namespace {
constexpr const char *BUS_NAME = "org.paceos.Hardware1";
constexpr const char *OBJECT_PATH = "/org/paceos/Hardware1";
constexpr const char *INTERFACE = "org.paceos.Hardware1";
GDBusConnection *connection = nullptr;
GMainLoop *mainLoop = nullptr;

struct Device {
    std::string id, category, name, vendor, model, driver, subsystem, sysfsPath;
    std::map<std::string, std::string> attributes;
};
std::string readText(const fs::path &path) {
    std::ifstream input(path);
    if (!input) return {};
    std::string value;
    std::getline(input, value);
    while (!value.empty() && std::isspace(static_cast<unsigned char>(value.back()))) value.pop_back();
    return value;
}
std::string readAll(const fs::path &path) {
    std::ifstream input(path);
    if (!input) return {};
    std::ostringstream out; out << input.rdbuf(); return out.str();
}
std::string linkName(const fs::path &path) {
    std::error_code ec; auto target = fs::canonical(path, ec);
    return ec ? std::string{} : target.filename().string();
}
std::string cleanId(std::string value) {
    for (char &c : value) if (!(std::isalnum(static_cast<unsigned char>(c)) || c == '-' || c == '_' || c == '/')) c = '_';
    return value;
}
void addDevice(std::vector<Device> &out, const std::string &category, const fs::path &entry) {
    std::error_code ec; if (!fs::exists(entry, ec)) return;
    Device d; d.category = category; d.sysfsPath = entry.string();
    d.id = cleanId(category + "/" + entry.filename().string());
    d.name = readText(entry / "product");
    if (d.name.empty()) d.name = readText(entry / "model");
    if (d.name.empty()) d.name = readText(entry / "name");
    if (d.name.empty()) d.name = entry.filename().string();
    d.vendor = readText(entry / "vendor");
    d.model = readText(entry / "device");
    if (d.vendor.empty()) d.vendor = readText(entry / "manufacturer");
    if (d.model.empty()) d.model = readText(entry / "product");
    d.driver = linkName(entry / "driver");
    d.subsystem = linkName(entry / "subsystem");
    for (const char *key : {"vendor", "device", "revision", "class", "type", "uevent", "modalias", "serial", "speed", "manufacturer", "product"}) {
        auto value = readText(entry / key); if (!value.empty()) d.attributes.emplace(key, value);
    }
    out.push_back(std::move(d));
}
void scanClass(std::vector<Device> &out, const char *category, const char *sysClass) {
    const fs::path root = fs::path("/sys/class") / sysClass;
    std::error_code ec; if (!fs::is_directory(root, ec)) return;
    for (fs::directory_iterator it(root, ec), end; !ec && it != end; it.increment(ec)) {
        const auto name = it->path().filename().string();
        if (name == "lo" || name.rfind("virtual", 0) == 0) continue;
        addDevice(out, category, it->path());
    }
}
std::vector<Device> inventory() {
    std::vector<Device> devices;
    scanClass(devices, "gpu", "drm"); scanClass(devices, "network", "net");
    scanClass(devices, "audio", "sound"); scanClass(devices, "bluetooth", "bluetooth");
    scanClass(devices, "storage", "block"); scanClass(devices, "usb", "usb");
    scanClass(devices, "printer", "printer"); scanClass(devices, "video", "video4linux");
    scanClass(devices, "input", "input"); scanClass(devices, "backlight", "backlight");

    Device cpu; cpu.id = "system/cpu"; cpu.category = "cpu"; cpu.name = "Processore";
    cpu.attributes["model"] = "unknown";
    std::istringstream cpuInfo(readAll("/proc/cpuinfo")); std::string line;
    while (std::getline(cpuInfo, line)) {
        if (line.rfind("model name", 0) == 0 || line.rfind("Hardware", 0) == 0) {
            const auto colon = line.find(':');
            if (colon != std::string::npos) cpu.attributes["model"] = line.substr(colon + 2);
            break;
        }
    }
    devices.push_back(std::move(cpu));
    Device memory; memory.id = "system/memory"; memory.category = "memory"; memory.name = "Memoria RAM";
    std::istringstream memInfo(readAll("/proc/meminfo"));
    while (std::getline(memInfo, line)) {
        if (line.rfind("MemTotal:", 0) == 0 || line.rfind("MemAvailable:", 0) == 0) {
            const auto colon = line.find(':');
            if (colon != std::string::npos) memory.attributes[line.substr(0, colon)] = line.substr(colon + 1);
        }
    }
    devices.push_back(std::move(memory)); return devices;
}
GVariant *deviceVariant(const Device &d) {
    GVariantBuilder b; g_variant_builder_init(&b, G_VARIANT_TYPE_VARDICT);
    g_variant_builder_add(&b, "{sv}", "id", g_variant_new_string(d.id.c_str()));
    g_variant_builder_add(&b, "{sv}", "category", g_variant_new_string(d.category.c_str()));
    g_variant_builder_add(&b, "{sv}", "name", g_variant_new_string(d.name.c_str()));
    g_variant_builder_add(&b, "{sv}", "vendor", g_variant_new_string(d.vendor.c_str()));
    g_variant_builder_add(&b, "{sv}", "model", g_variant_new_string(d.model.c_str()));
    g_variant_builder_add(&b, "{sv}", "driver", g_variant_new_string(d.driver.c_str()));
    g_variant_builder_add(&b, "{sv}", "subsystem", g_variant_new_string(d.subsystem.c_str()));
    g_variant_builder_add(&b, "{sv}", "driver_loaded", g_variant_new_boolean(!d.driver.empty()));
    return g_variant_builder_end(&b);
}
GVariant *detailsVariant(const Device &d) {
    GVariantBuilder b; g_variant_builder_init(&b, G_VARIANT_TYPE_VARDICT);
    g_variant_builder_add(&b, "{sv}", "id", g_variant_new_string(d.id.c_str()));
    g_variant_builder_add(&b, "{sv}", "category", g_variant_new_string(d.category.c_str()));
    g_variant_builder_add(&b, "{sv}", "name", g_variant_new_string(d.name.c_str()));
    g_variant_builder_add(&b, "{sv}", "vendor", g_variant_new_string(d.vendor.c_str()));
    g_variant_builder_add(&b, "{sv}", "model", g_variant_new_string(d.model.c_str()));
    g_variant_builder_add(&b, "{sv}", "driver", g_variant_new_string(d.driver.c_str()));
    g_variant_builder_add(&b, "{sv}", "subsystem", g_variant_new_string(d.subsystem.c_str()));
    g_variant_builder_add(&b, "{sv}", "sysfs_path", g_variant_new_string(d.sysfsPath.c_str()));
    for (const auto &item : d.attributes) g_variant_builder_add(&b, "{sv}", item.first.c_str(), g_variant_new_string(item.second.c_str()));
    return g_variant_builder_end(&b);
}
void returnError(GDBusMethodInvocation *invocation, const char *code, const char *message) {
    const std::string name = std::string(INTERFACE) + ".Error." + code;
    g_dbus_method_invocation_return_dbus_error(invocation, name.c_str(), message);
}
void handleMethod(GDBusConnection *, const gchar *, const gchar *, const gchar *, const gchar *method,
                  GVariant *parameters, GDBusMethodInvocation *invocation, gpointer) {
    if (g_str_equal(method, "ListDevices")) {
        const auto devices = inventory(); GVariantBuilder array;
        g_variant_builder_init(&array, G_VARIANT_TYPE("aa{sv}"));
        for (const auto &device : devices) g_variant_builder_add_value(&array, deviceVariant(device));
        g_dbus_method_invocation_return_value(invocation, g_variant_new("(aa{sv}s)", &array, "")); return;
    }
    if (g_str_equal(method, "GetDeviceDetails")) {
        const gchar *id = nullptr; g_variant_get(parameters, "(&s)", &id);
        if (!id || std::strlen(id) > 160) { returnError(invocation, "InvalidArgument", "Identificativo dispositivo non valido."); return; }
        const auto devices = inventory();
        const auto found = std::find_if(devices.begin(), devices.end(), [id](const Device &d) { return d.id == id; });
        if (found == devices.end()) { returnError(invocation, "NotFound", "Dispositivo non presente nell'inventario corrente."); return; }
        g_dbus_method_invocation_return_value(invocation, g_variant_new("(@a{sv}s)", detailsVariant(*found), "")); return;
    }
    returnError(invocation, "NotImplemented", "Operazione non implementata: il servizio resta in sola lettura.");
}
const GDBusInterfaceVTable vtable = {handleMethod, nullptr, nullptr, {nullptr}};
const char introspectionXml[] = R"XML(<node><interface name="org.paceos.Hardware1">
<method name="ListDevices"><arg name="devices" type="aa{sv}" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<method name="GetDeviceDetails"><arg name="device_id" type="s" direction="in"/><arg name="details" type="a{sv}" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<method name="ListDriverCandidates"><arg name="device_id" type="s" direction="in"/><arg name="candidates" type="aa{sv}" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<method name="GetDriverPlan"><arg name="device_id" type="s" direction="in"/><arg name="candidate_id" type="s" direction="in"/><arg name="plan" type="a{sv}" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<method name="ApplyDriverPlan"><arg name="plan_id" type="s" direction="in"/><arg name="operation_id" type="s" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<method name="GetOperationStatus"><arg name="operation_id" type="s" direction="in"/><arg name="status" type="a{sv}" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<method name="CancelOperation"><arg name="operation_id" type="s" direction="in"/><arg name="accepted" type="b" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<method name="GetRecoveryOptions"><arg name="device_id" type="s" direction="in"/><arg name="options" type="aa{sv}" direction="out"/><arg name="error_code" type="s" direction="out"/></method>
<signal name="DeviceInventoryChanged"/>
<signal name="DriverOperationProgress"><arg name="operation_id" type="s"/><arg name="phase" type="s"/><arg name="percent" type="u"/><arg name="message" type="s"/></signal>
<signal name="DriverOperationFinished"><arg name="operation_id" type="s"/><arg name="result" type="s"/><arg name="reboot_required" type="b"/><arg name="message" type="s"/></signal>
</interface></node>)XML";
}
int main() {
    GError *error = nullptr;
    GDBusNodeInfo *node = g_dbus_node_info_new_for_xml(introspectionXml, &error);
    if (!node) { g_printerr("Pace Hardware1 introspection: %s\n", error->message); g_clear_error(&error); return 1; }
    connection = g_bus_get_sync(G_BUS_TYPE_SESSION, nullptr, &error);
    if (!connection) { g_printerr("Pace Hardware1 D-Bus: %s\n", error->message); g_clear_error(&error); g_dbus_node_info_unref(node); return 1; }
    const guint registration = g_dbus_connection_register_object(connection, OBJECT_PATH, node->interfaces[0], &vtable, nullptr, nullptr, &error);
    if (!registration) { g_printerr("Pace Hardware1 registration: %s\n", error->message); g_clear_error(&error); g_object_unref(connection); g_dbus_node_info_unref(node); return 1; }
    const guint owner = g_bus_own_name_on_connection(connection, BUS_NAME, G_BUS_NAME_OWNER_FLAGS_NONE, nullptr, nullptr, nullptr, nullptr);
    mainLoop = g_main_loop_new(nullptr, FALSE);
    g_print("Pace Hardware1 ready (read-only inventory)\n");
    g_main_loop_run(mainLoop);
    g_main_loop_unref(mainLoop); g_bus_unown_name(owner);
    g_dbus_connection_unregister_object(connection, registration);
    g_object_unref(connection); g_dbus_node_info_unref(node); return 0;
}
