@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.
@REM ----------------------------------------------------------------------------
@REM Begin all REM://
@echo off
set "JAVA_HOME=C:\jbr"
set "PATH=C:\jbr\bin;%PATH%"
set "FIRESTORE_EMULATOR_HOST=localhost:8090"

@REM Set title
title %0

set MAVEN_PROJECTBASEDIR=%~dp0
set MAVEN_CMD_LINE_ARGS=%*

@REM Find java.exe
set "JAVA_HOME_DEFINED=false"
if defined JAVA_HOME set "JAVA_HOME_DEFINED=true"

if "%JAVA_HOME_DEFINED%"=="true" (
    set "JAVACMD=%JAVA_HOME%\bin\java.exe"
) else (
    set "JAVACMD=java"
)

@REM Download maven-wrapper.jar if needed
set WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"
set WRAPPER_URL="https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar"

if not exist %WRAPPER_JAR% (
    echo Downloading Maven Wrapper...
    powershell -Command "Invoke-WebRequest -Uri %WRAPPER_URL% -OutFile %WRAPPER_JAR%"
)

@REM Download Maven distribution
set PROPERTIES_FILE="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.properties"

for /f "tokens=1,* delims==" %%a in ('type %PROPERTIES_FILE% ^| findstr /i "distributionUrl"') do set MAVEN_DIST_URL=%%b

set MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists

@REM Extract maven version
for %%i in (%MAVEN_DIST_URL%) do set MAVEN_DIST_FILE=%%~nxi

if not exist "%MAVEN_HOME%\%MAVEN_DIST_FILE:.zip=%\bin\mvn.cmd" (
    echo Downloading Maven distribution...
    if not exist "%MAVEN_HOME%" mkdir "%MAVEN_HOME%"
    powershell -Command "Invoke-WebRequest -Uri '%MAVEN_DIST_URL%' -OutFile '%MAVEN_HOME%\%MAVEN_DIST_FILE%'"
    echo Extracting Maven...
    powershell -Command "Expand-Archive -Path '%MAVEN_HOME%\%MAVEN_DIST_FILE%' -DestinationPath '%MAVEN_HOME%' -Force"
)

@REM Find extracted Maven
for /d %%d in ("%MAVEN_HOME%\apache-maven-*") do set MAVEN_EXTRACTED=%%d

"%MAVEN_EXTRACTED%\bin\mvn.cmd" %MAVEN_CMD_LINE_ARGS%
