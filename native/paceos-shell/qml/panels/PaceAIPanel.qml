// PaceAI — pannello dell'assistente nativo PaceOS (interfaccia in sviluppo)
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

Rectangle {
    id: root
    width: 390
    anchors.top: parent.top
    anchors.bottom: taskbar.top
    anchors.right: parent.right
    anchors.margins: 12
    radius: 16
    color: "#f0181b24"
    border.color: "#ffffff20"
    visible: false

    Rectangle {
        anchors.fill: parent
        radius: parent.radius
        color: "#18202e"
        opacity: 0.96
    }

    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 18
        spacing: 14

        RowLayout {
            Layout.fillWidth: true
            spacing: 10
            Rectangle {
                width: 42; height: 42; radius: 13
                color: "#2b6ef2"
                Label { anchors.centerIn: parent; text: "P"; color: "white"; font.pixelSize: 23; font.bold: true }
            }
            ColumnLayout {
                Layout.fillWidth: true
                spacing: 2
                Label { text: "PaceAI"; color: "#f2f3f7"; font.pixelSize: 18; font.bold: true }
                RowLayout {
                    spacing: 6
                    Rectangle { width: 7; height: 7; radius: 4; color: "#e5a84b" }
                    Label { text: "Assistente di sistema · in sviluppo"; color: "#aeb7c8"; font.pixelSize: 10 }
                }
            }
            ToolButton {
                text: "×"
                onClicked: root.visible = false
                contentItem: Label { text: parent.text; color: "#d8deea"; font.pixelSize: 22; horizontalAlignment: Text.AlignHCenter; verticalAlignment: Text.AlignVCenter }
                background: Rectangle { radius: 8; color: parent.hovered ? "#ffffff18" : "transparent" }
            }
        }

        Rectangle { Layout.fillWidth: true; height: 1; color: "#ffffff18" }

        ColumnLayout {
            Layout.fillWidth: true
            Layout.fillHeight: true
            spacing: 12
            Item { Layout.fillHeight: true }
            Rectangle {
                Layout.fillWidth: true
                radius: 14
                color: "#26364f"
                border.color: "#3d5a82"
                implicitHeight: welcome.implicitHeight + 28
                ColumnLayout {
                    id: welcome
                    anchors.fill: parent
                    anchors.margins: 14
                    spacing: 8
                    Label { text: "Ciao! Sono PaceAI."; color: "#ffffff"; font.pixelSize: 17; font.bold: true }
                    Label {
                        Layout.fillWidth: true
                        text: "Sarò il tuo assistente integrato in PaceOS. Potrò aiutarti con file, applicazioni, impostazioni, dispositivi e NAS."
                        color: "#d8e2f2"; wrapMode: Text.WordWrap; font.pixelSize: 12
                    }
                }
            }
            Label { text: "Cosa potrai chiedermi"; color: "#aeb7c8"; font.pixelSize: 11; font.bold: true }
            Repeater {
                model: [
                    ["⌕", "Trova un file o un'app"],
                    ["⚙", "Aiutami con le impostazioni"],
                    ["▣", "Controlla lo stato del sistema"],
                    ["▤", "Gestisci il mio NAS"]
                ]
                delegate: Rectangle {
                    Layout.fillWidth: true
                    height: 42
                    radius: 10
                    color: "#ffffff08"
                    border.color: "#ffffff14"
                    RowLayout {
                        anchors.fill: parent
                        anchors.leftMargin: 12
                        anchors.rightMargin: 12
                        spacing: 10
                        Label { text: modelData[0]; color: "#79a7ff"; font.pixelSize: 17 }
                        Label { text: modelData[1]; color: "#e4e9f2"; font.pixelSize: 12 }
                        Item { Layout.fillWidth: true }
                        Label { text: "›"; color: "#8996aa"; font.pixelSize: 18 }
                    }
                }
            }
            Item { Layout.fillHeight: true }
        }

        Rectangle { Layout.fillWidth: true; height: 1; color: "#ffffff18" }

        Rectangle {
            Layout.fillWidth: true
            height: 48
            radius: 12
            color: "#ffffff0b"
            border.color: "#ffffff20"
            RowLayout {
                anchors.fill: parent
                anchors.leftMargin: 12
                anchors.rightMargin: 8
                Label { Layout.fillWidth: true; text: "La chat sarà attivata durante l'integrazione AI"; color: "#8996aa"; font.pixelSize: 11; wrapMode: Text.WordWrap }
                Label { text: "➤"; color: "#60718c"; font.pixelSize: 17 }
            }
        }
        Label {
            Layout.fillWidth: true
            text: "Anteprima grafica: Gateway e modello AI non sono ancora collegati."
            color: "#7f8ba0"; font.pixelSize: 9; horizontalAlignment: Text.AlignHCenter; wrapMode: Text.WordWrap
        }
    }
}
