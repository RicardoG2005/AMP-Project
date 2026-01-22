@echo off
echo ========================================
echo Pushing AMP Project to GitHub
echo ========================================
echo.

REM Clear proxy environment variables for this session
set HTTP_PROXY=
set HTTPS_PROXY=
set http_proxy=
set https_proxy=
set NO_PROXY=*

REM Navigate to project directory
cd /d "%~dp0"

echo Current directory: %CD%
echo.

REM Verify remote is set
echo Checking git remote...
git remote -v
echo.

REM Configure git to not use proxy for this push
git config http.proxy ""
git config https.proxy ""

echo Attempting to push to GitHub...
echo You will be prompted for credentials:
echo   Username: RicardoG2005
echo   Password: Use a Personal Access Token (not your GitHub password)
echo.
echo If you need to create a token, visit: https://github.com/settings/tokens
echo.
pause

REM Push to GitHub with no proxy
git -c http.proxy= -c https.proxy= push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Your code has been pushed!
    echo ========================================
    echo.
    echo Visit your repository at:
    echo https://github.com/RicardoG2005/AMP-Project
    echo.
) else (
    echo.
    echo ========================================
    echo Push failed. Try one of these options:
    echo ========================================
    echo.
    echo Option 1: Use GitHub Desktop (Easiest)
    echo   1. Download: https://desktop.github.com/
    echo   2. Install and sign in
    echo   3. File -^> Add Local Repository
    echo   4. Select this folder
    echo   5. Click "Publish repository"
    echo.
    echo Option 2: Fix proxy settings
    echo   1. Press Windows Key + R
    echo   2. Type: sysdm.cpl
    echo   3. Advanced tab -^> Environment Variables
    echo   4. Delete HTTP_PROXY and HTTPS_PROXY variables
    echo   5. Restart computer and try again
    echo.
    echo Option 3: Use Git Bash instead of this batch file
    echo   Open Git Bash and run: git push -u origin main
    echo.
)

pause
