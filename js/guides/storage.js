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
        summary: "The share is visible but a user cannot open or save files.",
        tags: ["smb", "nas", "permissions", "ntfs", "share"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "How access is decided",
            body: "A Windows file share checks two sets of permissions: the share permissions and the NTFS permissions on the folder. Over the network, the more restrictive of the two applies, so both must allow the user."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "On the file server, list the share permissions.```Get-SmbShareAccess -Name \"Finance\"```",
              "List the NTFS permissions on the shared folder.```icacls D:\\Shares\\Finance```",
              "On the client, confirm which account and groups the user is signed in with.```whoami /groups```",
              "Check whether the client has saved a different account for this server.```cmdkey /list```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Add the user to the group that should have access, instead of granting the user directly.",
              "If the group is missing from the share permissions, grant it.```Grant-SmbShareAccess -Name \"Finance\" -AccountName \"CONTOSO\\Finance\" -AccessRight Change```",
              "If the group is missing from the NTFS permissions, grant Modify on the folder and everything inside it.```icacls D:\\Shares\\Finance /grant \"CONTOSO\\Finance:(OI)(CI)M\"```"
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not fix this by granting Everyone full control of the folder. It opens the data to every account that can reach the share."
          },
          {
            type: "callout",
            variant: "tip",
            body: "New group membership only applies at sign-in. Have the user sign out and back in before testing again."
          }
        ]
      }
    ]
  }
;
