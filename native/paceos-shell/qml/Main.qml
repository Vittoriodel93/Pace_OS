// PaceOS Shell — desktop root
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import "panels"
import "windows"
import "apps"
import "onboarding"

Window {
    id: desktop
    width: 1600; height: 900
    visible: true
    title: "PaceOS"
    color: "#101116"
    readonly property color accent: "#2b6ef2"
    readonly property color accentSoft: "#2b6ef229"
    readonly property color panelBg: "#26272dc9"
    readonly property color textColor: "#f2f3f7"
    readonly property color dimText: "#f2f3f79e"
    property int __zCounter: 10
    property bool firstRunMode: Qt.application.arguments.indexOf("--first-run") >= 0

    ListModel { id: windowsModel }

    Rectangle {
        anchors.fill: parent
        gradient: Gradient {
            GradientStop { position: 0.0; color: "#3a4a7a" }
            GradientStop { position: 0.55; color: "#1d2540" }
            GradientStop { position: 1.0; color: "#0d1020" }
        }
        Image { anchors.fill: parent; source: "/wallpaper.jpg"; fillMode: Image.PreserveAspectCrop; opacity: 0.9 }
    }

    Repeater {
        model: windowsModel
        delegate: WindowFrame {
            winTitle: title
            winX: x; winY: y; winW: w; winH: h; winZ: z
            onClosed: windowsModel.remove(index)
            contentComponent: Component {
                Loader {
                    anchors.fill: parent
                    property string selectedTitle: title
                    sourceComponent: appId === "explorer" ? fileManagerComponent : placeholderComponent
                    onLoaded: {
                        if (item && item.appName !== undefined)
                            item.appName = selectedTitle
                    }
                }
            }
        }
    }

    Component { id: fileManagerComponent; FileManager { } }
    Component { id: placeholderComponent; Placeholder { } }

    Column {
        x: 14; y: 14; spacing: 6
        Repeater {
            model: ["Questo PC", "Cestino", "Documenti"]
            delegate: Rectangle {
                width: 88; height: 84; radius: 8; color: "#ffffff00"
                Column {
                    anchors.centerIn: parent; spacing: 4
                    Rectangle {
                        width: 34; height: 28; radius: 4
                        anchors.horizontalCenter: parent.horizontalCenter
                        color: index === 1 ? "#00000000" : "#fbbf24"
                        border.color: "#a16207"
                        visible: index !== 1
                    }
                    Text { text: modelData; color: "#fff"; font.pixelSize: 12; horizontalAlignment: Text.AlignHCenter }
                }
                MouseArea {
                    anchors.fill: parent
                    onDoubleClicked: windowsModel.append({ appId: "explorer", title: modelData,
                        x: 120 + windowsModel.count * 32, y: 80 + windowsModel.count * 24,
                        w: 860, h: 540, z: windowsModel.count + 1 })
                }
            }
        }
    }

    StartMenu {
        id: startMenu
        anchors.horizontalCenter: parent.horizontalCenter
        anchors.bottom: taskbar.top
        anchors.bottomMargin: 8
        visible: false
    }
    Taskbar {
        id: taskbar
        onStartClicked: startMenu.visible = !startMenu.visible
        onAppLaunched: (name) => {
            if (name === "PaceAI") {
                aiPanel.visible = !aiPanel.visible
            } else {
                windowsModel.append({ appId: name === "Esplora File" ? "explorer" : name,
                    title: name, x: 120 + windowsModel.count * 32,
                    y: 80 + windowsModel.count * 24, w: 860, h: 540,
                    z: windowsModel.count + 1 })
            }
        }
    }
    PaceAIPanel { id: aiPanel }

    FirstRunWizard {
        id: firstRunWizard
        visible: desktop.firstRunMode
        onFinished: (preferences) => {
            console.info("PaceOS first-run preferences collected; provisioning service integration is pending.");
            desktop.firstRunMode = false
        }
    }
}
