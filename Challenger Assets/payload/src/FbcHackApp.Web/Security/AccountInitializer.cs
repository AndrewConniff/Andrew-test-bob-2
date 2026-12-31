using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Identity;

namespace FbcHackApp.Web.Security;

internal enum AccessGuideMode { None, PrivateFiles }

internal static class AccountInitializer
{
    internal static async Task<IReadOnlyDictionary<string, string>> InitializeAsync(
        AccountStore store, string? privateDirectory = null, Uri? applicationUrl = null,
        AccessGuideMode guideMode = AccessGuideMode.None)
    {
        if (guideMode is not (AccessGuideMode.None or AccessGuideMode.PrivateFiles))
            throw new ArgumentOutOfRangeException(nameof(guideMode));
        if (guideMode == AccessGuideMode.PrivateFiles
            && Environment.GetEnvironmentVariable("FBC_TEST_GUIDE_FREE") == "1")
            throw new InvalidOperationException("Access-guide writing is prohibited during guide-free validation.");
        if (guideMode == AccessGuideMode.PrivateFiles && string.IsNullOrWhiteSpace(privateDirectory))
            throw new ArgumentException("A private access directory is required to write guides.", nameof(privateDirectory));
        if (guideMode == AccessGuideMode.PrivateFiles && Directory.Exists(privateDirectory))
            throw new IOException("The private access directory already exists. Existing credentials will not be replaced.");

        if (guideMode == AccessGuideMode.PrivateFiles)
            PrivateFiles.EnsureDirectory(privateDirectory!);
        var accounts = new List<AppAccount>();
        var passwords = new Dictionary<string, string>();
        var hasher = new PasswordHasher<AppAccount>();
        // Learner deployment initializes only its participant account. No coach credential is generated here.
        foreach (var role in new[] { "Participant" })
        {
            var username = role.ToLowerInvariant();
            var password = RandomNumberGenerator.GetString(
                "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", 8);
            var account = new AppAccount(username, role, string.Empty, Guid.NewGuid().ToString("N"));
            accounts.Add(account with { PasswordHash = hasher.HashPassword(account, password) });
            passwords.Add(username, password);
            if (guideMode == AccessGuideMode.None)
                continue;

            await PrivateFiles.WriteNewAsync(
                Path.Combine(privateDirectory!, $"{username}-access.json"),
                JsonSerializer.SerializeToUtf8Bytes(new { username, password, role }));
            var roleHelp = role == "Coach"
                ? "This account can open the coach workspace for facilitator-only features. Keep this guide with coaches."
                : "Use this account for the learner business workflow. It cannot open the coach workspace.";
            var applicationLink = applicationUrl is null
                ? "the application link supplied with your scenario instructions"
                : $"[the application]({applicationUrl.AbsoluteUri})";
            var instructions = $"""
                # {role} application access

                1. Open {applicationLink}.
                2. Sign in with the username and password below.
                3. Choose Sign out when you finish.

                - Username: `{username}`
                - Password: `{password}`

                These are demo application credentials, not your Microsoft or Azure account.
                {roleHelp}
                Keep this access guide with its intended users; do not publish it in a public repository.
                """;
            await PrivateFiles.WriteNewAsync(
                Path.Combine(privateDirectory!, $"{username}-access.md"),
                System.Text.Encoding.UTF8.GetBytes(instructions));
        }

        // Keep the access files if creation fails, so a partially completed initialization is not concealed.
        await store.CreateAsync(accounts);
        return passwords;
    }
}
