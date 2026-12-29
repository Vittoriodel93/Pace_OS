// PaceOS Shell — entry point
#include "filesclient.h"

#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include <QQmlContext>
#include <QQuickStyle>

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);
    QGuiApplication::setApplicationName(QStringLiteral("paceshell"));
    QGuiApplication::setApplicationDisplayName(QStringLiteral("PaceOS Shell"));
    QGuiApplication::setOrganizationName(QStringLiteral("PaceOS"));
    QQuickStyle::setStyle(QStringLiteral("Basic"));

    FilesClient filesClient;
    QQmlApplicationEngine engine;
    engine.rootContext()->setContextProperty(QStringLiteral("filesClient"), &filesClient);
    QObject::connect(&engine, &QQmlApplicationEngine::objectCreationFailed,
                     &app, []() { QCoreApplication::exit(-1); },
                     Qt::QueuedConnection);
    engine.loadFromModule("Pace", "Main");
    return app.exec();
}
