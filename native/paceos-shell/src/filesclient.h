#pragma once
#include <QObject>
#include <QVariantList>
#include <QVariantMap>
#include <QString>
#include <QStringList>
class FilesClient final : public QObject {
 Q_OBJECT
 Q_PROPERTY(QString homeUri READ homeUri CONSTANT)
public:
 explicit FilesClient(QObject *parent=nullptr);
 QString homeUri() const;
 Q_INVOKABLE void listDirectory(const QString&,const QString& token=QString(),uint pageSize=100);
 Q_INVOKABLE void getItemInfo(const QString&);
 Q_INVOKABLE void createDirectory(const QString&,const QString&);
 Q_INVOKABLE void createEmptyFile(const QString&,const QString&);
 Q_INVOKABLE void renameItem(const QString&,const QString&);
 Q_INVOKABLE void startCopy(const QStringList&,const QString&);
 Q_INVOKABLE void startMove(const QStringList&,const QString&);
 Q_INVOKABLE void startTrash(const QStringList&);
 Q_INVOKABLE void cancelJob(const QString&);
 Q_INVOKABLE void restoreTrashItem(const QString&);
 Q_INVOKABLE void listMounts();
signals:
 void directoryListed(const QVariantList&,const QString&);
 void itemInfoReady(const QVariantMap&);
 void mountsListed(const QVariantList&);
 void operationFinished(const QString&,const QString&);
 void jobStarted(const QString&,const QString&);
 void jobProgress(const QString&,uint,uint,const QString&);\n void jobBytesProgress(const QString&,qulonglong,qulonglong,const QString&);
 void jobFinished(const QString&,const QString&,const QString&);
 void directoryChanged(const QString&);
 void requestFailed(const QString&,const QString&);
private slots:
 void onBusDirectoryChanged(const QString&);
 void onBusJobProgress(const QString&,uint,uint,const QString&);\n void onBusJobBytesProgress(const QString&,qulonglong,qulonglong,const QString&);
 void onBusJobFinished(const QString&,const QString&,const QString&,const QString&);
private:
 bool available(QString *reason=nullptr) const;
 void callStringResult(const QString&,const QVariantList&);
};