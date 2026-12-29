#include "filesclient.h"

#include <QDBusConnection>
#include <QDBusInterface>
#include <QDBusPendingCall>
#include <QDBusPendingCallWatcher>
#include <QDBusPendingReply>
#include <QDBusMetaType>
#include <QVariantMap>

namespace {
constexpr auto kService = "org.paceos.Files1";
constexpr auto kPath = "/org/paceos/Files1";
constexpr auto kInterface = "org.paceos.Files1";
}

FilesClient::FilesClient(QObject *parent) : QObject(parent) {}

bool FilesClient::available(QString *reason) const {
    if (!QDBusConnection::sessionBus().isConnected()) {
        if (reason) *reason = QStringLiteral("Bus D-Bus della sessione non disponibile.");
        return false;
    }
    QDBusInterface service(kService, kPath, kInterface, QDBusConnection::sessionBus());
    if (!service.isValid()) {
        if (reason) *reason = QStringLiteral("Pace Files non è avviato. Avvia il servizio utente e riprova.");
        return false;
    }
    return true;
}

void FilesClient::listDirectory(const QString &uri, const QString &pageToken, uint pageSize) {
    QString reason;
    if (!available(&reason)) {
        emit requestFailed(QStringLiteral("ListDirectory"), reason);
        return;
    }
    QDBusInterface service(kService, kPath, kInterface, QDBusConnection::sessionBus());
    auto *watcher = new QDBusPendingCallWatcher(
        service.asyncCall(QStringLiteral("ListDirectory"), uri, pageToken, pageSize), this);
    connect(watcher, &QDBusPendingCallWatcher::finished, this,
            [this](QDBusPendingCallWatcher *finished) {
        QDBusPendingReply<QVariantList, QString> reply = *finished;
        if (reply.isError()) {
            emit requestFailed(QStringLiteral("ListDirectory"), reply.error().message());
        } else {
            emit directoryListed(reply.argumentAt<0>(), reply.argumentAt<1>());
        }
        finished->deleteLater();
    });
}

void FilesClient::getItemInfo(const QString &uri) {
    QString reason;
    if (!available(&reason)) {
        emit requestFailed(QStringLiteral("GetItemInfo"), reason);
        return;
    }
    QDBusInterface service(kService, kPath, kInterface, QDBusConnection::sessionBus());
    auto *watcher = new QDBusPendingCallWatcher(
        service.asyncCall(QStringLiteral("GetItemInfo"), uri), this);
    connect(watcher, &QDBusPendingCallWatcher::finished, this,
            [this](QDBusPendingCallWatcher *finished) {
        QDBusPendingReply<QVariantMap> reply = *finished;
        if (reply.isError()) {
            emit requestFailed(QStringLiteral("GetItemInfo"), reply.error().message());
        } else {
            emit itemInfoReady(reply.value());
        }
        finished->deleteLater();
    });
}
