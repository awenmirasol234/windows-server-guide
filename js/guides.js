// Content only. See README.md for how to add a guide.
// In body/items text: `inline code`, and ``` on both sides for a command block.

export const modules = [
  {
    id: "windows-server",
    title: "Windows Server",
    summary: "Remote access, services and server administration.",
    icon: "server",
    guides: [
      {
        id: "rdp-connection-fails",
        title: "Remote Desktop connection fails",
        summary: "The server is online but Remote Desktop will not connect.",
        tags: ["rdp", "remote desktop", "3389", "firewall"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Symptoms",
            body: "The Remote Desktop client reports that it can't connect to the remote computer, while the server still responds to other services such as file shares."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "From the client, test the Remote Desktop port. `TcpTestSucceeded : True` means the network path is fine.```Test-NetConnection SERVER01 -Port 3389```",
              "On the server, use the local console or an out-of-band console and check that the service is running.```Get-Service TermService```",
              "Check whether remote connections are allowed. `0` means allowed and `1` means blocked.```Get-ItemProperty 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name fDenyTSConnections```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Allow remote connections, from an elevated PowerShell window.```Set-ItemProperty 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name fDenyTSConnections -Value 0```",
              "Enable the built-in firewall rules.```Enable-NetFirewallRule -DisplayGroup \"Remote Desktop\"```",
              "If the user is not an administrator, add them to the Remote Desktop Users group.```Add-LocalGroupMember -Group \"Remote Desktop Users\" -Member \"CONTOSO\\jsmith\"```"
            ]
          },
          {
            type: "callout",
            variant: "danger",
            body: "Never expose port 3389 directly to the internet. Use a VPN or Remote Desktop Gateway for outside access."
          },
          {
            type: "callout",
            variant: "solution",
            body: "Run the port test again from the client. When it succeeds, Remote Desktop should reach the sign-in prompt."
          }
        ]
      }
    ]
  },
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
  },
  {
    id: "networking",
    title: "Networking",
    summary: "Connectivity, DNS and firewall issues.",
    icon: "network",
    guides: [
      {
        id: "dns-not-resolving",
        title: "DNS not resolving",
        summary: "A client can reach an IP address but not a hostname.",
        tags: ["dns", "network", "hostname"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Symptoms",
            body: "Connecting by IP address works, but connecting by name fails with an error such as \"host not found\". This points to name resolution and not to the network itself."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "On the client, check which DNS servers are configured.```Get-DnsClientServerAddress -AddressFamily IPv4```",
              "Look up the name with the client's normal settings.```Resolve-DnsName server01.contoso.local```",
              "Ask the DNS server directly, replacing the address with your own. If this works but the previous step fails, the client is using the wrong DNS server.```Resolve-DnsName server01.contoso.local -Server 192.168.1.10```"
            ]
          },
          {
            type: "image",
            alt: "PowerShell window showing a successful Resolve-DnsName lookup",
            caption: "A successful lookup returns the record name, type and IP address."
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Point the client at the correct DNS server. If it uses DHCP, correct the DNS option on the DHCP server instead.```Set-DnsClientServerAddress -InterfaceAlias \"Ethernet\" -ServerAddresses 192.168.1.10```",
              "Clear old answers from the client cache.```Clear-DnsClientCache```",
              "If no client can resolve names, check the service on the DNS server.```Get-Service DNS```"
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Domain-joined computers should use only your domain's DNS servers. Adding a public DNS server as a backup causes intermittent sign-in and lookup failures."
          },
          {
            type: "callout",
            variant: "solution",
            body: "When `Resolve-DnsName` returns the right address without the `-Server` option, name resolution is fixed."
          }
        ]
      },
      {
        id: "firewall-blocking-port",
        title: "Firewall blocking a port",
        summary: "An application works on the server but not from other computers.",
        tags: ["firewall", "port", "network", "tcp"],
        updated: "2026-12-17",
        sections: [
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "On the server, confirm the application is listening. This example uses port 8443.```Get-NetTCPConnection -State Listen -LocalPort 8443```",
              "Check the local address in the result. `127.0.0.1` or `::1` means the application only accepts local connections, so change its settings and not the firewall.",
              "From another computer, test the port.```Test-NetConnection SERVER01 -Port 8443```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Check which firewall profile the server is using.```Get-NetConnectionProfile```",
              "Allow the port for that profile only. This example uses the domain profile.```New-NetFirewallRule -DisplayName \"My App TCP 8443\" -Direction Inbound -Protocol TCP -LocalPort 8443 -Action Allow -Profile Domain```",
              "Run the port test again from the other computer."
            ]
          },
          {
            type: "callout",
            variant: "danger",
            body: "Do not turn Windows Firewall off to solve this. Open only the port the application needs."
          },
          {
            type: "callout",
            variant: "note",
            body: "If the port is still blocked, check for a firewall between the two computers and for firewall rules set by Group Policy."
          }
        ]
      }
    ]
  }
];
