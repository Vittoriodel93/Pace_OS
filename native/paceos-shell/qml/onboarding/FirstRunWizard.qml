// PaceOS First Run Experience — native shell only
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

Item {
    id: root
    anchors.fill: parent
    signal finished(var preferences)

    property int step: 0
    property string displayName: ""
    property string userName: ""
    property string deviceName: "PaceOS-PC"
    property string language: "Italiano"
    property string region: "Italia"
    property string keyboard: "Italiano"
    property string timeZone: "Europe/Rome"
    property bool diagnostics: false
    property bool personalizedTips: true

    readonly property color ink: "#f5f7ff"
    readonly property color muted: "#aeb8d0"
    readonly property color blue: "#4b83ff"

    Rectangle {
        anchors.fill: parent
        gradient: Gradient {
            GradientStop { position: 0; color: "#101522" }
            GradientStop { position: 0.58; color: "#17264a" }
            GradientStop { position: 1; color: "#101522" }
        }
    }

    RowLayout {
        anchors.fill: parent
        anchors.margins: 48
        spacing: 42

        ColumnLayout {
            Layout.preferredWidth: 300
            Layout.fillHeight: true
            spacing: 18

            Rectangle {
                width: 58; height: 58; radius: 18
                color: "#4b83ff"
                Text { anchors.centerIn: parent; text: "P"; color: "white"; font.pixelSize: 34; font.bold: true }
            }
            Text {
                text: "PaceOS"
                color: ink
                font.pixelSize: 34
                font.bold: true
            }
            Text {
                Layout.fillWidth: true
                text: "La tua esperienza.\nIl tuo spazio.\nIl tuo sistema."
                color: muted
                font.pixelSize: 18
                lineHeight: 1.3
            }
            Item { Layout.fillHeight: true }
            Repeater {
                model: ["Benvenuto", "Lingua e area", "Profilo", "Rete", "Privacy", "Pronto"]
                delegate: RowLayout {
                    Layout.fillWidth: true
                    spacing: 12
                    Rectangle {
                        width: 28; height: 28; radius: 14
                        color: index === root.step ? blue : (index < root.step ? "#245b49" : "#ffffff14")
                        Text {
                            anchors.centerIn: parent
                            text: index < root.step ? "✓" : (index + 1)
                            color: "white"; font.pixelSize: 12; font.bold: true
                        }
                    }
                    Text {
                        text: modelData
                        color: index === root.step ? ink : muted
                        font.pixelSize: 14
                        font.bold: index === root.step
                    }
                }
            }
            Item { Layout.fillHeight: true }
            Text { text: "Configurazione iniziale PaceOS"; color: "#7f8ba5"; font.pixelSize: 11 }
        }

        Rectangle {
            Layout.fillWidth: true
            Layout.fillHeight: true
            radius: 28
            color: "#202a40"
            border.color: "#ffffff18"

            ColumnLayout {
                anchors.fill: parent
                anchors.margins: 42
                spacing: 22

                Item { Layout.fillHeight: true; Layout.preferredHeight: 8 }

                StackLayout {
                    Layout.fillWidth: true
                    Layout.fillHeight: true
                    currentIndex: root.step

                    // 0 — Welcome
                    ColumnLayout {
                        spacing: 18
                        Text { text: "Benvenuto in PaceOS"; color: ink; font.pixelSize: 32; font.bold: true }
                        Text {
                            Layout.fillWidth: true
                            text: "Siamo felici di averti qui. Bastano pochi passaggi per preparare il tuo ambiente e personalizzare la prima esperienza."
                            color: muted; font.pixelSize: 16; wrapMode: Text.WordWrap
                        }
                        Rectangle {
                            Layout.fillWidth: true; Layout.preferredHeight: 190; radius: 20
                            gradient: Gradient {
                                GradientStop { position: 0; color: "#315fc0" }
                                GradientStop { position: 1; color: "#19294c" }
                            }
                            Column {
                                anchors.centerIn: parent; spacing: 10
                                Text { anchors.horizontalCenter: parent.horizontalCenter; text: "P"; color: "white"; font.pixelSize: 68; font.bold: true }
                                Text { anchors.horizontalCenter: parent.horizontalCenter; text: "Semplice. Veloce. Tuo."; color: "#e5edff"; font.pixelSize: 16 }
                            }
                        }
                        Text { text: "La procedura viene avviata dall'installazione nativa, non dalla demo web."; color: "#8fa6d4"; font.pixelSize: 12; wrapMode: Text.WordWrap }
                    }

                    // 1 — Locale
                    ColumnLayout {
                        spacing: 14
                        Text { text: "Partiamo dalle tue preferenze"; color: ink; font.pixelSize: 28; font.bold: true }
                        Text { text: "Scegli lingua, area geografica e impostazioni locali."; color: muted; font.pixelSize: 15 }
                        Label { text: "Lingua del sistema"; color: ink }
                        ComboBox { Layout.fillWidth: true; model: ["Italiano", "English", "Deutsch", "Français", "Español"]; currentIndex: 0; onActivated: root.language = currentText }
                        Label { text: "Paese o area geografica"; color: ink }
                        ComboBox { Layout.fillWidth: true; model: ["Italia", "San Marino", "Svizzera", "Regno Unito", "Stati Uniti", "Altro"]; currentIndex: 0; onActivated: root.region = currentText }
                        Label { text: "Layout tastiera"; color: ink }
                        ComboBox { Layout.fillWidth: true; model: ["Italiano", "Italiano (Mac)", "US", "UK", "Altro"]; currentIndex: 0; onActivated: root.keyboard = currentText }
                        Label { text: "Fuso orario"; color: ink }
                        ComboBox { Layout.fillWidth: true; model: ["Europe/Rome", "Europe/London", "Europe/Paris", "Europe/Berlin", "UTC", "America/New_York"]; currentIndex: 0; onActivated: root.timeZone = currentText }
                    }

                    // 2 — Profile
                    ColumnLayout {
                        spacing: 14
                        Text { text: "Chi userà questo dispositivo?"; color: ink; font.pixelSize: 28; font.bold: true }
                        Text { text: "Prepara il profilo e assegna un nome al computer."; color: muted; font.pixelSize: 15 }
                        Label { text: "Nome da visualizzare"; color: ink }
                        TextField { Layout.fillWidth: true; placeholderText: "Es. Vittorio"; text: root.displayName; onTextChanged: root.displayName = text }
                        Label { text: "Nome utente desiderato"; color: ink }
                        TextField { Layout.fillWidth: true; placeholderText: "es. vittorio"; text: root.userName; onTextChanged: root.userName = text }
                        Label { text: "Nome del dispositivo"; color: ink }
                        TextField { Layout.fillWidth: true; text: root.deviceName; onTextChanged: root.deviceName = text }
                        Text {
                            Layout.fillWidth: true
                            text: "La creazione dell'account Linux e l'impostazione sicura della password saranno completate dal servizio account dell'installer prima della distribuzione finale."
                            color: "#f4c879"; font.pixelSize: 12; wrapMode: Text.WordWrap
                        }
                    }

                    // 3 — Network
                    ColumnLayout {
                        spacing: 16
                        Text { text: "Connetti PaceOS"; color: ink; font.pixelSize: 28; font.bold: true }
                        Text {
                            Layout.fillWidth: true
                            text: "Una connessione Internet permette di scaricare aggiornamenti e applicazioni. Potrai configurare Wi-Fi o rete cablata anche in seguito."
                            color: muted; font.pixelSize: 15; wrapMode: Text.WordWrap
                        }
                        Rectangle {
                            Layout.fillWidth: true; Layout.preferredHeight: 94; radius: 16
                            color: "#ffffff0c"; border.color: "#ffffff1c"
                            RowLayout {
                                anchors.fill: parent; anchors.margins: 18
                                Text { text: "◉"; color: blue; font.pixelSize: 28 }
                                ColumnLayout {
                                    Layout.fillWidth: true; spacing: 4
                                    Text { text: "Rete e Wi-Fi"; color: ink; font.pixelSize: 16; font.bold: true }
                                    Text { text: "La selezione delle reti sarà gestita da NetworkManager."; color: muted; font.pixelSize: 12; wrapMode: Text.WordWrap }
                                }
                                Text { text: "›"; color: muted; font.pixelSize: 26 }
                            }
                        }
                        Text { text: "Puoi continuare senza connessione."; color: muted; font.pixelSize: 13 }
                    }

                    // 4 — Privacy
                    ColumnLayout {
                        spacing: 16
                        Text { text: "La tua privacy, le tue regole"; color: ink; font.pixelSize: 28; font.bold: true }
                        Text { text: "Scegli le preferenze iniziali. Potrai modificarle in qualsiasi momento nelle Impostazioni."; color: muted; font.pixelSize: 15; wrapMode: Text.WordWrap }
                        CheckBox {
                            text: "Consenti suggerimenti e consigli personalizzati"
                            checked: root.personalizedTips
                            onToggled: root.personalizedTips = checked
                        }
                        CheckBox {
                            text: "Consenti l'invio facoltativo di dati diagnostici"
                            checked: root.diagnostics
                            onToggled: root.diagnostics = checked
                        }
                        Text {
                            Layout.fillWidth: true
                            text: "La diagnostica è disattivata per impostazione predefinita. Nessun dato viene inviato da questa schermata dimostrativa: il consenso dovrà essere collegato al servizio privacy nativo."
                            color: "#8fa6d4"; font.pixelSize: 12; wrapMode: Text.WordWrap
                        }
                    }

                    // 5 — Ready
                    ColumnLayout {
                        spacing: 18
                        Text { text: "Benvenuto a bordo!"; color: ink; font.pixelSize: 32; font.bold: true }
                        Text {
                            Layout.fillWidth: true
                            text: "Le tue preferenze iniziali sono pronte. PaceOS ti aspetta."
                            color: muted; font.pixelSize: 16; wrapMode: Text.WordWrap
                        }
                        Rectangle {
                            Layout.fillWidth: true; Layout.preferredHeight: 150; radius: 18
                            color: "#173d35"; border.color: "#2b8069"
                            Column {
                                anchors.centerIn: parent; spacing: 8
                                Text { anchors.horizontalCenter: parent.horizontalCenter; text: "✓"; color: "#7ce0b5"; font.pixelSize: 38 }
                                Text { anchors.horizontalCenter: parent.horizontalCenter; text: "PaceOS è pronto per il prossimo passo"; color: ink; font.pixelSize: 17; font.bold: true }
                                Text { anchors.horizontalCenter: parent.horizontalCenter; text: "L'installer applicherà le impostazioni e creerà l'account."; color: "#b4d7cb"; font.pixelSize: 12 }
                            }
                        }
                    }
                }

                Item { Layout.fillHeight: true; Layout.preferredHeight: 4 }

                RowLayout {
                    Layout.fillWidth: true
                    spacing: 12
                    Button {
                        text: "Indietro"
                        visible: root.step > 0
                        onClicked: root.step = Math.max(0, root.step - 1)
                    }
                    Item { Layout.fillWidth: true }
                    Button {
                        text: root.step === 5 ? "Completa" : (root.step === 0 ? "Inizia" : "Avanti")
                        highlighted: true
                        enabled: root.step !== 2 || (root.displayName.trim().length > 0 && /^[a-z_][a-z0-9_-]*$/.test(root.userName.trim()))
                        onClicked: {
                            if (root.step < 5) {
                                root.step += 1
                            } else {
                                root.finished({
                                    displayName: root.displayName.trim(),
                                    userName: root.userName.trim(),
                                    deviceName: root.deviceName.trim(),
                                    language: root.language,
                                    region: root.region,
                                    keyboard: root.keyboard,
                                    timeZone: root.timeZone,
                                    diagnostics: root.diagnostics,
                                    personalizedTips: root.personalizedTips
                                })
                            }
                        }
                    }
                }
            }
        }
    }
}
