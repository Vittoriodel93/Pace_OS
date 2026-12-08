// Placeholder — contenuto dimostrativo per le finestre della fase 1.
import QtQuick
import QtQuick.Controls
Rectangle {
    property string appName: "App"
    color: "transparent"
    Column {
        anchors.centerIn: parent; spacing: 8
        Label { anchors.horizontalCenter: parent.horizontalCenter; text: appName; color: desktop.textColor; font.pixelSize: 22 }
        Label { anchors.horizontalCenter: parent.horizontalCenter; text: "Contenuto in arrivo nella Fase 2 — vedi Piano Tecnico"; color: desktop.dimText; font.pixelSize: 13 }
    }
}