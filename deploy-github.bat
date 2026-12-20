@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
title GitHub Deploy - etqa/certificate

cd /d "%~dp0"

set "REPO_URL=https://github.com/etqa/certificate.git"
set "BRANCH=main"

echo ================================================
echo   GitHub Upload ^& Update Tool
echo   Repo   : %REPO_URL%
echo   Branch : %BRANCH%
echo   Folder : %CD%
echo ================================================
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Git is not installed or not in PATH.
    echo Please install Git from: https://git-scm.com/downloads
    goto :end
)

:: 1. Initialize git repo if needed
if not exist ".git" (
    echo [1/4] Initializing new Git repository...
    git init -b %BRANCH%
    if errorlevel 1 (
        git init
        git branch -M %BRANCH%
    )
    echo.
)

:: 2. Configure remote origin
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo [2/4] Adding remote origin: %REPO_URL%
    git remote add origin "%REPO_URL%"
) else (
    for /f "delims=" %%R in ('git remote get-url origin') do set "CUR_URL=%%R"
    if /i not "!CUR_URL!"=="%REPO_URL%" (
        echo [2/4] Updating remote origin to: %REPO_URL%
        git remote set-url origin "%REPO_URL%"
    ) else (
        echo [2/4] Remote origin OK: !CUR_URL!
    )
)
echo.

:: Make sure we are on the target branch
for /f "delims=" %%B in ('git rev-parse --abbrev-ref HEAD 2^>nul') do set "CUR_BRANCH=%%B"
if defined CUR_BRANCH (
    if /i not "!CUR_BRANCH!"=="%BRANCH%" (
        if /i not "!CUR_BRANCH!"=="HEAD" (
            git branch -M %BRANCH%
        )
    )
)

:: 3. Stage and commit changes
echo [3/4] Checking for changes...
git status -s
echo.

set "HAS_CHANGES="
for /f "delims=" %%S in ('git status --porcelain') do set "HAS_CHANGES=1"

if defined HAS_CHANGES (
    set "MSG="
    set /p "MSG=Enter commit message (press Enter for default): "
    if "!MSG!"=="" (
        for /f "delims=" %%D in ('powershell -NoProfile -Command "Get-Date -Format \"yyyy-MM-dd HH:mm\""') do set "NOW=%%D"
        set "MSG=Update certificate (!NOW!)"
    )
    echo.
    echo Staging all files...
    git add -A
    if errorlevel 1 (
        echo [ERROR] git add failed.
        goto :end
    )
    echo Committing: "!MSG!"
    git commit -m "!MSG!"
    if errorlevel 1 (
        echo [ERROR] git commit failed.
        echo Tip: If Git asks for user.name / user.email, run:
        echo   git config --global user.name "Your Name"
        echo   git config --global user.email "you@example.com"
        goto :end
    )
) else (
    echo No new local changes to commit.
)
echo.

:: 4. Push to GitHub
echo [4/4] Pushing to GitHub (%BRANCH%)...
git push -u origin %BRANCH%
if errorlevel 1 (
    echo.
    echo [INFO] Initial push failed. Checking if remote has newer commits...
    git pull --rebase origin %BRANCH%
    if errorlevel 1 (
        echo.
        echo [ERROR] Push/pull failed.
        echo Check your internet connection, GitHub sign-in, or resolve any conflicts above.
        echo If the remote repo was initialized with unrelated files ^(e.g. README^), run manually:
        echo   git pull origin %BRANCH% --allow-unrelated-histories
        goto :end
    )
    echo Retrying push...
    git push -u origin %BRANCH%
    if errorlevel 1 (
        echo [ERROR] Push failed again. See the message above.
        goto :end
    )
)

echo.
echo ================================================
echo   [SUCCESS] Uploaded to GitHub successfully!
echo   https://github.com/etqa/certificate
echo ================================================

:end
echo.
pause
endlocal
