export const windowsServerModule = 
  {
    id: "windows-server",
    title: "Windows Server",
    summary: "Remote access, services and server administration.",
    icon: "server",
    guides: [
      {
        id: "rdp-connection-fails",
        title: "Remote Desktop connection fails",
        summary: "The server is online, but Remote Desktop cannot connect.",
        tags: ["rdp", "remote desktop", "3389", "firewall"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Symptoms",
            body: "Remote Desktop cannot connect to the server, but other services, such as file shares, still work."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "From the client, test the Remote Desktop port. If `TcpTestSucceeded : True` appears, the network path is working.```Test-NetConnection SERVER01 -Port 3389```",
              "On the server, open a local or out-of-band console. Check that the Remote Desktop service is running.```Get-Service TermService```",
              "Check whether remote connections are allowed. A value of `0` means allowed. A value of `1` means blocked.```Get-ItemProperty 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name fDenyTSConnections```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Open PowerShell as an administrator. Allow remote connections.```Set-ItemProperty 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name fDenyTSConnections -Value 0```",
              "Enable the built-in Windows Firewall rules for Remote Desktop.```Enable-NetFirewallRule -DisplayGroup \"Remote Desktop\"```",
              "If the user is not an administrator, add the user to the Remote Desktop Users group.```Add-LocalGroupMember -Group \"Remote Desktop Users\" -Member \"CONTOSO\\jsmith\"```"
            ]
          },
          {
            type: "callout",
            variant: "danger",
            body: "Never expose port 3389 directly to the internet. Use a VPN or Remote Desktop Gateway for access from outside the network."
          },
          {
            type: "callout",
            variant: "solution",
            body: "Run the port test again from the client. When it succeeds, Remote Desktop should show the sign-in screen."
          }
        ]
      },
      {
        id: "create-active-directory-ou-user",
        title: "Create an OU and a new domain user",
        summary: "Create an Organizational Unit (OU) and place a new Active Directory user inside it.",
        tags: ["active directory", "ad", "ou", "user", "account"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Before you start",
            body: "This guide creates a domain user in Active Directory. It does not create a local account that exists on only one server. You need a domain controller with Active Directory Users and Computers installed. You also need permission to create OUs and users."
          },
          {
            type: "steps",
            title: "Create the OU",
            items: [
              "Sign in to the domain controller, or use a computer with the Active Directory administration tools installed.",
              "Open Server Manager. Select Tools, then select Active Directory Users and Computers.",
              "In the left pane, expand your domain. Right-click the domain name. Select New, then select Organizational Unit.",
              "Enter a clear name for the OU, such as `Sales` or `Workstations`. Keep \"Protect container from accidental deletion\" enabled. Select OK.",
              "Select the new OU in the left pane. Create the user here, not in the default Users container."
            ]
          },
          {
            type: "steps",
            title: "Create the user",
            items: [
              "Right-click the new OU. Select New, then select User.",
              "Enter the user's first name, last name, and logon name. Follow your organization's naming standard, such as `jsmith`.",
              "Select Next. Enter a temporary password. Choose whether the user must change it at the next sign-in. Do not send passwords by email or chat.",
              "Select Next. Review the details, then select Finish.",
              "Open the new user. Select the Member Of tab. Add only the groups the user needs. Use groups instead of granting permissions directly to the user."
            ]
          },
          {
            type: "steps",
            title: "Check the account",
            items: [
              "Confirm that the user appears in the new OU and is not disabled. A disabled account has a down arrow on its icon.",
              "Test the account from a computer connected to the domain. Use the domain logon format, such as `CONTOSO\\jsmith`.",
              "If the user must change the password, have them set a new private password at the first sign-in."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not add a normal user to Domain Admins or other administrator groups just to make access work. Add the smallest group membership that gives the user what they need."
          },
          {
            type: "callout",
            variant: "note",
            body: "An OU is a container for organizing users, computers, and groups. You can also use it later to apply Group Policy. Creating an OU does not grant access to files or applications."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The task is complete when the user appears in the correct OU, can sign in to the domain, and has only the required group memberships."
          }
        ]
      },
      {
        id: "windows-user-cannot-sign-in",
        title: "User cannot sign in to Windows Server",
        summary: "Find why a domain user cannot sign in and restore access safely.",
        tags: ["sign-in", "login", "user", "active directory", "password", "account lockout"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "What this guide covers",
            body: "Use this guide when a domain user cannot sign in to Windows Server or another computer connected to the domain. Common causes include a wrong sign-in format, an expired or locked account, a disabled account, or a connection problem with the domain controller."
          },
          {
            type: "steps",
            title: "Check the sign-in details",
            items: [
              "Confirm that the user is typing the correct account name. Try `CONTOSO\\jsmith` or `jsmith@contoso.local`.",
              "Make sure the user is using the correct domain, not a local account. A local account uses the format `SERVER01\\localuser`.",
              "Check Caps Lock and the keyboard language.",
              "If Windows says the password is wrong, stop guessing. More attempts can lock the account."
            ]
          },
          {
            type: "steps",
            title: "Check the account in Active Directory",
            items: [
              "On a domain controller, open Server Manager. Select Tools, then select Active Directory Users and Computers.",
              "Find the user in the correct OU and open the user's properties.",
              "On the Account tab, check whether the account is disabled, locked out, expired, or limited to specific computers.",
              "If the account is locked out, select Unlock account, then select Apply. If the password is expired or unknown, reset it and give the user a temporary password securely.",
              "Ask the user to sign in again. Have them change the temporary password if required."
            ]
          },
          {
            type: "steps",
            title: "Check the computer and domain connection",
            items: [
              "If the computer is outside the company network, connect it to the company network or VPN before using a domain account.",
              "From an administrator session, check whether the computer can find a domain controller. Replace the example domain with yours.```nltest /dsgetdc:contoso.local```",
              "Check the computer's date, time, and time zone. A large time difference can prevent sign-in.",
              "If only this computer has the problem, restart it and test again. If many users cannot sign in, check the domain controller, DNS, and network before changing user accounts."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Never ask a user to send you a password. Reset it through the approved administrator process and send the temporary password through a secure channel."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The problem is fixed when the user can sign in with the correct domain account, the account is enabled and unlocked, and the computer can reach a domain controller."
          }
        ]
      },
      {
        id: "windows-service-stopped",
        title: "A Windows service is stopped",
        summary: "Find why a Windows service stopped and start it without changing other services.",
        tags: ["service", "services", "startup", "windows", "troubleshooting"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Before you start",
            body: "A service is a background program that provides a Windows or application feature. Use the exact service name when you troubleshoot. Do not change a service just because it is stopped. Some services run only when needed."
          },
          {
            type: "steps",
            title: "Check the service",
            items: [
              "Open Start. Search for Services and open the Services app as an administrator.",
              "Find the service named in the error message. Read the Status and Startup Type columns.",
              "Open the service properties. Check the Service name, Startup type, Log On account, and Dependencies tabs.",
              "Open PowerShell as an administrator. Check the service status. Replace `Spooler` with the actual service name.```Get-Service -Name Spooler```"
            ]
          },
          {
            type: "steps",
            title: "Start or restart it",
            items: [
              "If the service is stopped but should be running, right-click it and select Start.",
              "If the service is running but the application still fails, save the user's work. Then right-click the service and select Restart.",
              "If the service stops immediately, open its properties and check the Dependencies tab. Start the required dependency services first.",
              "If the service must start after every reboot, set Startup type to Automatic or Automatic (Delayed Start) only when the application documentation requires it.",
              "To use PowerShell, start the service with its exact service name.```Start-Service -Name Spooler```"
            ]
          },
          {
            type: "steps",
            title: "Find the reason it stopped",
            items: [
              "Open Event Viewer. Expand Windows Logs and select System.",
              "Look for Service Control Manager errors from the time the service stopped. Record the event ID and the full error message.",
              "Check the application log and the service's installation or configuration files for a more specific error.",
              "If the service failed after a configuration or software change, undo only that known change or follow the application's repair instructions."
            ]
          },
          {
            type: "callout",
            variant: "danger",
            body: "Do not set every service to Automatic or restart critical services repeatedly. The wrong service settings can stop Windows or applications from starting."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The issue is fixed when the correct service starts, stays running, and the application or Windows feature works normally."
          }
        ]
      },
      {
        id: "client-cannot-connect-to-domain",
        title: "Client cannot connect to the domain",
        summary: "Fix DNS, network, and trust problems when a Windows client cannot connect to the domain.",
        tags: ["domain", "active directory", "dns", "domain join", "ctug.local"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "What this guide covers",
            body: "This guide uses `ctug.local` as the example domain. It assumes the Windows Server is a domain controller and provides DNS. Replace the example server IP with your Windows Server's real IP address."
          },
          {
            type: "steps",
            title: "Check the Windows Server",
            items: [
              "On the Windows Server, open PowerShell as an administrator and run `ipconfig`.",
              "Write down the server's IPv4 address, such as `192.168.1.10`. Use a fixed IP address so clients can always find the server.",
              "Confirm that Active Directory Domain Services and DNS Server are installed and running. The client must use the domain controller's DNS."
            ]
          },
          {
            type: "steps",
            title: "Set the client's DNS server",
            items: [
              "On the client, open the network adapter's IPv4 settings.",
              "Set Preferred DNS server to the Windows Server's IP address, such as `192.168.1.10`.",
              "Do not use a public DNS server as the client's primary DNS. Domain computers must use the domain controller's DNS to find `ctug.local`.",
              "Open PowerShell as an administrator on the client. Clear the DNS cache and renew the IP address.```ipconfig /flushdns\nipconfig /renew```"
            ]
          },
          {
            type: "steps",
            title: "Test the connection",
            items: [
              "Test the server's network address. Replace the example IP with your server's IP.```ping 192.168.1.10```",
              "Check whether the client can find the domain.```nslookup ctug.local```",
              "Find a domain controller for the domain.```nltest /dsgetdc:ctug.local```",
              "If the IP ping works but `nslookup` or `nltest` fails, fix DNS before joining the domain."
            ]
          },
          {
            type: "steps",
            title: "Join the client to the domain",
            items: [
              "On the client, open Settings. Select System, then select About.",
              "Select Advanced system settings. Open the Computer Name tab and select Change.",
              "Select Domain and enter `ctug.local`.",
              "Enter domain administrator or delegated credentials when Windows asks for them.",
              "Restart the client. Then sign in with a domain account such as `CTUG\\jsmith` or `jsmith@ctug.local`."
            ]
          },
          {
            type: "steps",
            title: "Repair a client that was already joined",
            items: [
              "Check that the client's date, time, and time zone match the domain. A large time difference can prevent sign-in.",
              "Sign in with an administrator account. Open PowerShell as an administrator and test the computer's secure channel.```Test-ComputerSecureChannel -Verbose```",
              "If the test reports a problem, repair the secure channel.```Test-ComputerSecureChannel -Repair```",
              "If repair fails, sign in with a local administrator account. Join the client to a temporary workgroup, restart it, and join `ctug.local` again."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not point a domain client directly to Google DNS or another public DNS server. The client may reach the internet but still fail to find Active Directory."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The client is fixed when it can resolve `ctug.local`, `nltest /dsgetdc:ctug.local` finds a domain controller, and a domain user can sign in after the restart."
          }
        ]
      },
      {
        id: "create-active-directory-security-group",
        title: "Create and use an Active Directory security group",
        summary: "Create a domain security group and use it to manage access to a shared folder.",
        tags: ["security group", "active directory", "permissions", "ntfs", "file share"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Why use a security group",
            body: "A security group lets you manage access for many users at once. For example, add users to `CTUG-Sales-Modify`, then grant that group Modify access to the Sales folder."
          },
          {
            type: "steps",
            title: "Create the group",
            items: [
              "Open Server Manager. Select Tools, then select Active Directory Users and Computers.",
              "Expand your domain and select the OU where your organization keeps security groups. If there is no suitable OU, ask your administrator before creating one.",
              "Right-click the OU. Select New, then select Group.",
              "Enter a clear name, such as `CTUG-Sales-Modify`.",
              "Set Group scope to Global and Group type to Security. Select OK.",
              "Open the group properties. Add a short description that explains which resource the group controls."
            ]
          },
          {
            type: "steps",
            title: "Add users to the group",
            items: [
              "Open the group properties and select the Members tab.",
              "Select Add. Enter a user's name, select Check Names, and select OK.",
              "Repeat for each approved user. Then select Apply.",
              "Add users to groups based on their job access. Do not add every user to an administrator group."
            ]
          },
          {
            type: "steps",
            title: "Give the group access to a shared folder",
            items: [
              "On the file server, right-click the folder. Select Properties and open the Sharing tab.",
              "Select Advanced Sharing. Select Share this folder, then open Permissions.",
              "Add the security group. Remove access that is not required. Grant only the needed share permission, such as Read or Change.",
              "Open the Security tab and add the same group with the required NTFS permission. Use Modify for users who need to create, edit, and delete files.",
              "Select Apply and OK. Test the folder with a normal user account that belongs to the group."
            ]
          },
          {
            type: "steps",
            title: "Confirm that access works",
            items: [
              "Have the user sign out and sign back in. This refreshes the user's group membership.",
              "Open the share using a path such as `\\\\SERVER01\\Sales`.",
              "If access is denied, check both the Share and Security tabs. Windows uses the more restrictive result from the two permission sets.",
              "From the user's computer, run `whoami /groups` to confirm that the new group is in the user's sign-in token."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not grant Everyone Full Control just to make a permission problem disappear. Give the security group only the access required for its job."
          },
          {
            type: "callout",
            variant: "tip",
            body: "Use a naming pattern that describes both the resource and access level, such as `CTUG-Finance-Read` or `CTUG-Finance-Modify`."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The setup is complete when approved users can access the shared folder, unapproved users cannot, and future access changes can be made by updating group membership."
          }
        ]
      },
      {
        id: "reset-domain-user-password",
        title: "Reset a domain user password",
        summary: "Reset an Active Directory user's password and help them sign in safely.",
        tags: ["password", "reset", "active directory", "user", "account lockout"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Before you start",
            body: "You need permission to reset passwords in the user's domain. This guide applies to domain users, not local accounts."
          },
          {
            type: "steps",
            title: "Reset the password",
            items: [
              "On a domain controller or administrator computer, open Server Manager. Select Tools, then select Active Directory Users and Computers.",
              "Expand your domain and open the OU that contains the user.",
              "Right-click the user account and select Reset Password.",
              "Enter a temporary password that meets the domain's password rules. Enter it again to confirm.",
              "Keep User must change password at next logon selected. This lets the user choose a private password.",
              "If the account is locked out, select Unlock the user's account. Then select OK."
            ]
          },
          {
            type: "steps",
            title: "Check the account",
            items: [
              "Open the user's properties and select the Account tab.",
              "Confirm that Account is disabled is not selected.",
              "Check the account expiration setting. If the account should not expire, select Never under Account expires, but follow your organization's policy.",
              "Select Apply, then select OK."
            ]
          },
          {
            type: "steps",
            title: "Help the user sign in",
            items: [
              "Give the temporary password to the user through an approved secure channel. Do not send it in normal email or chat.",
              "Tell the user to sign in with the domain format, such as `CTUG\\jsmith` or `jsmith@ctug.local`.",
              "The user should change the temporary password when Windows asks.",
              "If sign-in still fails, check that the computer is connected to the domain network, uses the domain controller for DNS, and has the correct date and time."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Never ask a user to tell you their new password. Administrators should reset the account and provide only a temporary password."
          },
          {
            type: "callout",
            variant: "note",
            body: "Resetting a password does not add the user to groups or grant access to files. Check group membership separately if the user can sign in but cannot access a resource."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The reset is complete when the user can sign in with the temporary password and has changed it to a private password."
          }
        ]
      }
    ]
  }
;
