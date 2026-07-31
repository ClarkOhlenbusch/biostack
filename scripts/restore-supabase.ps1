Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;

[StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
public struct CREDENTIAL {
    public int Flags;
    public int Type;
    public IntPtr TargetName;
    public IntPtr Comment;
    public long LastWritten;
    public int CredentialBlobSize;
    public IntPtr CredentialBlob;
    public int Persist;
    public int AttributeCount;
    public IntPtr Attributes;
    public IntPtr TargetAlias;
    public IntPtr UserName;
}

public static class CredReader {
    [DllImport("Advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern bool CredRead(string target, int type, int reservedFlag, out IntPtr credentialPtr);
    [DllImport("Advapi32.dll", SetLastError = true)]
    public static extern bool CredFree(IntPtr cred);

    public static string Read(string target) {
        IntPtr credPtr;
        if (!CredRead(target, 1, 0, out credPtr)) return null;
        var cred = (CREDENTIAL)Marshal.PtrToStructure(credPtr, typeof(CREDENTIAL));
        var bytes = new byte[cred.CredentialBlobSize];
        Marshal.Copy(cred.CredentialBlob, bytes, 0, cred.CredentialBlobSize);
        CredFree(credPtr);
        var unicode = Encoding.Unicode.GetString(bytes).TrimEnd('\0');
        if (unicode.StartsWith("sbp_") || unicode.StartsWith("eyJ")) return unicode;
        return Encoding.UTF8.GetString(bytes).TrimEnd('\0');
    }
}
"@

$targets = @(
    "Supabase CLI:access-token",
    "LegacyGeneric:target=Supabase CLI:access-token"
)

$token = $null
foreach ($target in $targets) {
    $token = [CredReader]::Read($target)
    if ($token) { break }
}

if (-not $token) {
    Write-Error "Could not read Supabase access token from credential store."
    exit 1
}

$ref = if ($args[0]) { $args[0] } else { "efdbeqycvvzgobfltlhq" }
$headers = @{ Authorization = "Bearer $token" }

try {
    $null = Invoke-RestMethod -Method Post -Uri "https://api.supabase.com/v1/projects/$ref/restore" -Headers $headers
    Write-Output "Restore initiated for project $ref"
} catch {
    Write-Error $_
    exit 1
}
