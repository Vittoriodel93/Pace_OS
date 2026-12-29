import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

Rectangle {
    id: root
    color: "#17191f"
    property string currentUri: "file://" + (Qt.platform.os === "windows" ? "/" : "") + StandardPaths.writableLocation(StandardPaths.HomeLocation).toString().replace(/^file:\/\//, "")
    property string nextPageToken: ""
    property bool loading: false
    property var entries: []

    function loadDirectory(token) {
        loading = true
        nextPageToken = token || ""
        filesClient.listDirectory(currentUri, nextPageToken, 100)
    }

    Connections {
        target: filesClient
        function onDirectoryListed(items, nextToken) {
            root.entries = items
            root.nextPageToken = nextToken
            root.loading = false
        }
        function onRequestFailed(operation, message) {
            root.loading = false
            statusText.text = operation + ": " + message
        }
    }

    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 12
        spacing: 10
        RowLayout {
            Layout.fillWidth: true
            TextField {
                id: locationField
                Layout.fillWidth: true
                text: root.currentUri
                color: "#f2f3f7"
                placeholderText: "URI della cartella (file:///..., smb://...)"
                onAccepted: { root.currentUri = text; root.loadDirectory("") }
            }
            Button { text: "Apri"; onClicked: { root.currentUri = locationField.text; root.loadDirectory("") } }
            Button { text: "Home"; onClicked: {
                root.currentUri = StandardPaths.writableLocation(StandardPaths.HomeLocation)
                locationField.text = root.currentUri
                root.loadDirectory("")
            }}
        }
        Label {
            id: statusText
            Layout.fillWidth: true
            color: "#aeb4c2"
            text: root.loading ? "Caricamento…" : (root.entries.length + " elementi")
            elide: Text.ElideRight
        }
        ListView {
            id: list
            Layout.fillWidth: true
            Layout.fillHeight: true
            clip: true
            model: root.entries
            delegate: Rectangle {
                required property var modelData
                width: list.width
                height: 42
                radius: 5
                color: mouse.containsMouse ? "#303440" : "transparent"
                RowLayout {
                    anchors.fill: parent
                    anchors.leftMargin: 10
                    anchors.rightMargin: 10
                    Label {
                        text: modelData.item_type === "directory" ? "📁" :
                              (modelData.item_type === "symlink" ? "↗" : "📄")
                        color: "#e5e7eb"
                    }
                    Label {
                        Layout.fillWidth: true
                        text: modelData.display_name || modelData.name || "(senza nome)"
                        color: "#f2f3f7"
                        elide: Text.ElideRight
                    }
                    Label {
                        text: modelData.item_type
                        color: "#9299a8"
                        font.pixelSize: 11
                    }
                }
                MouseArea {
                    id: mouse
                    anchors.fill: parent
                    hoverEnabled: true
                    onDoubleClicked: {
                        if (modelData.item_type === "directory") {
                            root.currentUri = modelData.uri
                            locationField.text = root.currentUri
                            root.loadDirectory("")
                        } else {
                            filesClient.getItemInfo(modelData.uri)
                        }
                    }
                }
            }
        }
        RowLayout {
            Layout.fillWidth: true
            Label {
                Layout.fillWidth: true
                color: "#9299a8"
                text: root.nextPageToken.length ? "Altri elementi disponibili" : "Fine elenco"
            }
            Button {
                text: "Aggiorna"
                enabled: !root.loading
                onClicked: root.loadDirectory("")
            }
            Button {
                text: "Carica altri"
                enabled: !root.loading && root.nextPageToken.length > 0
                onClicked: root.loadDirectory(root.nextPageToken)
            }
        }
    }

    Component.onCompleted: {
        root.currentUri = StandardPaths.writableLocation(StandardPaths.HomeLocation)
        locationField.text = root.currentUri
        root.loadDirectory("")
    }
}
