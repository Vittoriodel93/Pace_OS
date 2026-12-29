#pragma once

#include <QObject>
#include <QVariantList>
#include <QString>

class FilesClient final : public QObject {
    Q_OBJECT
public:
    explicit FilesClient(QObject *parent = nullptr);

    Q_INVOKABLE void listDirectory(const QString &uri,
                                   const QString &pageToken = QString(),
                                   uint pageSize = 100);
    Q_INVOKABLE void getItemInfo(const QString &uri);

signals:
    void directoryListed(const QVariantList &entries, const QString &nextPageToken);
    void itemInfoReady(const QVariantMap &info);
    void requestFailed(const QString &operation, const QString &message);

private:
    bool available(QString *reason = nullptr) const;
};
