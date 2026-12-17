export const storageModule = 
  {
    id: "storage",
    title: "NAS & Storage",
    summary: "File shares, permissions and disk problems.",
    icon: "storage",
    guides: [
      {
        id: "smb-access-denied",
        title: "Access denied on a file share",
        summary: "The share is visible, but a user cannot open or save files.",
        tags: ["smb", "nas", "permissions", "ntfs", "share"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "How access is decided",
            body: "A Windows file share checks two permission sets: Share permissions and NTFS permissions on the folder. Windows uses the more restrictive result, so both sets must allow the user."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "On the file server, list the Share permissions.```Get-SmbShareAccess -Name \"Finance\"```",
              "List the NTFS permissions on the shared folder.```icacls D:\\Shares\\Finance```",
              "On the client, check the account and groups used for sign-in.```whoami /groups```",
              "Check whether the client saved a different account for this server.```cmdkey /list```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Add the user to the group that should have access. Do not grant access directly to the user.",
              "If the group is missing from the Share permissions, add it.```Grant-SmbShareAccess -Name \"Finance\" -AccountName \"CONTOSO\\Finance\" -AccessRight Change```",
              "If the group is missing from the NTFS permissions, grant Modify on the folder and its contents.```icacls D:\\Shares\\Finance /grant \"CONTOSO\\Finance:(OI)(CI)M\"```"
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not grant Everyone full control to fix this problem. That gives access to every account that can reach the share."
          },
          {
            type: "callout",
            variant: "tip",
            body: "New group membership applies at the next sign-in. Have the user sign out and back in before testing again."
          }
        ]
      }
    ]
  }
;
