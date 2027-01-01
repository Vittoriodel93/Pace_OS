cmake_minimum_required(VERSION 3.20)
project(pace-hardwared VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(PkgConfig REQUIRED)
pkg_check_modules(GIO REQUIRED IMPORTED_TARGET gio-2.0)

add_executable(pace-hardwared src/main.cpp)
target_link_libraries(pace-hardwared PRIVATE PkgConfig::GIO)
target_compile_options(pace-hardwared PRIVATE -Wall -Wextra -Wpedantic)

include(GNUInstallDirs)
install(TARGETS pace-hardwared RUNTIME DESTINATION ${CMAKE_INSTALL_BINDIR})
install(FILES data/org.paceos.Hardware1.service
        DESTINATION ${CMAKE_INSTALL_DATADIR}/dbus-1/services)
