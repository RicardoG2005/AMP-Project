# How to Push Code to GitHub

## The Issue
Your system has proxy environment variables set to an invalid address (`127.0.0.1:9`), which is blocking the connection to GitHub.

## Solution 1: Remove Proxy Settings (Recommended)

### Step 1: Open PowerShell as Administrator
1. Press `Windows Key + X`
2. Select "Windows PowerShell (Admin)" or "Terminal (Admin)"

### Step 2: Remove Proxy Environment Variables
Run these commands in the admin PowerShell:

```powershell
[System.Environment]::SetEnvironmentVariable('HTTP_PROXY', $null, 'User')
[System.Environment]::SetEnvironmentVariable('HTTPS_PROXY', $null, 'User')
[System.Environment]::SetEnvironmentVariable('http_proxy', $null, 'User')
[System.Environment]::SetEnvironmentVariable('https_proxy', $null, 'User')
```

### Step 3: Close and Reopen Your Terminal
Close all terminal windows and open a new one.

### Step 4: Push to GitHub
Navigate to your project and push:

```powershell
cd "c:\Users\ricar\Downloads\AMP Project"
git push -u origin main
```

You'll be prompted for your GitHub credentials:
- **Username**: RicardoG2005
- **Password**: Use a Personal Access Token (not your GitHub password)

### Step 5: Create a Personal Access Token (if needed)
If you don't have a token:
1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name like "AMP Project Push"
4. Select scope: `repo` (full control of private repositories)
5. Click "Generate token"
6. Copy the token and use it as your password when pushing

---

## Solution 2: Use GitHub Desktop (Easier Alternative)

1. Download GitHub Desktop: https://desktop.github.com/
2. Install and sign in with your GitHub account
3. Click "File" → "Add Local Repository"
4. Browse to: `c:\Users\ricar\Downloads\AMP Project`
5. Click "Publish repository" button
6. Make sure it's set to "Public"
7. Click "Publish Repository"

---

## Solution 3: Use Git Bash Instead

If PowerShell is causing issues:

1. Open Git Bash (should be installed with Git)
2. Navigate to your project:
   ```bash
   cd "/c/Users/ricar/Downloads/AMP Project"
   ```
3. Unset proxy variables:
   ```bash
   unset HTTP_PROXY
   unset HTTPS_PROXY
   unset http_proxy
   unset https_proxy
   ```
4. Push:
   ```bash
   git push -u origin main
   ```

---

## Verify Your Repository

After pushing, visit:
https://github.com/RicardoG2005/AMP-Project

Your code should be there!
