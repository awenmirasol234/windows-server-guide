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
      },
      {
        id: "create-active-directory-ou-user",
        title: "Create an OU and a new domain user",
        summary: "Create an Organizational Unit and place a new Active Directory user inside it.",
        tags: ["active directory", "ad", "ou", "user", "account"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Before you start",
            body: "This guide creates a domain user in Active Directory. It does not create a local account that exists on only one server. You need a domain controller with Active Directory Users and Computers installed, plus permission to create OUs and users."
          },
          {
            type: "steps",
            title: "Create the OU",
            items: [
              "Sign in to the domain controller, or to a computer with the Active Directory administration tools installed.",
              "Open Server Manager, select Tools, and open Active Directory Users and Computers.",
              "In the left pane, expand your domain. Right-click the domain name, select New, and then select Organizational Unit.",
              "Enter a clear name for the OU, such as `Sales` or `Workstations`. Leave \"Protect container from accidental deletion\" enabled, then select OK.",
              "Select the new OU in the left pane. The user should be created here, not in the default Users container."
            ]
          },
          {
            type: "steps",
            title: "Create the user",
            items: [
              "Right-click the new OU, select New, and then select User.",
              "Enter the user's first name, last name, and a logon name. Use the naming format your organization already follows, such as `jsmith`.",
              "Select Next, enter a temporary password, and choose whether the user must change it at the next sign-in. Do not send passwords in an email or chat message.",
              "Select Next, review the details, and select Finish.",
              "Open the new user, select the Member Of tab, and add only the groups the user needs. Use groups instead of granting permissions directly to the user."
            ]
          },
          {
            type: "steps",
            title: "Check the account",
            items: [
              "Confirm that the user appears inside the new OU and that the account is not disabled. A disabled account has a down-arrow on its icon.",
              "Test the account from a domain-connected computer with the domain logon format, such as `CONTOSO\\jsmith`.",
              "If the user was required to change the password, let them set a new private password at the first sign-in."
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
            body: "An OU is a container for organizing users, computers, and groups. It can also be used later to apply Group Policy. Creating an OU by itself does not grant access to files or applications."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The task is complete when the user is visible in the intended OU, can sign in to the domain, and has only the required group memberships."
          }
        ]
      },
      {
        id: "windows-user-cannot-sign-in",
        title: "User cannot sign in to Windows Server",
        summary: "Find out why a domain user cannot sign in and restore access safely.",
        tags: ["sign-in", "login", "user", "active directory", "password", "account lockout"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "What this guide covers",
            body: "Use this guide when a domain user cannot sign in to Windows Server or another domain-connected computer. The cause is commonly a wrong sign-in format, an expired or locked account, a disabled account, or a problem reaching the domain controller."
          },
          {
            type: "steps",
            title: "Check the sign-in details",
            items: [
              "Confirm that the user is typing the correct account name. Try the domain format `CONTOSO\\jsmith` or the user principal name format `jsmith@contoso.local`.",
              "Make sure the user is connecting to the correct domain and not trying to use a local account by mistake. A local account uses the format `SERVER01\\localuser`.",
              "Check whether Caps Lock is on and whether the keyboard is using the expected language layout.",
              "If the error says the password is wrong, do not keep guessing. Repeated attempts can lock the account."
            ]
          },
          {
            type: "steps",
            title: "Check the account in Active Directory",
            items: [
              "On a domain controller, open Server Manager, select Tools, and open Active Directory Users and Computers.",
              "Find the user in the correct OU and open the user's properties.",
              "On the Account tab, check whether the account is disabled, locked out, expired, or restricted to specific logon computers.",
              "If the account is locked out, select Unlock account, then select Apply. If the password is expired or unknown, reset it and give the user a temporary password securely.",
              "Ask the user to sign in again and change the temporary password if that option was selected."
            ]
          },
          {
            type: "steps",
            title: "Check the computer and domain connection",
            items: [
              "If the computer is off the company network, connect it to the company network or VPN before signing in with a domain account.",
              "From an existing administrator session, check that the computer can find a domain controller. Replace the domain name with yours.```nltest /dsgetdc:contoso.local```",
              "Check that the computer's date, time, and time zone are correct. A large time difference can prevent domain authentication.",
              "If only this computer has the problem, restart it and test again. If many users cannot sign in, investigate the domain controller, DNS, and network before changing user accounts."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Never ask a user to send you their password. Reset it through the approved administrator process and deliver the temporary password through a secure channel."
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
        summary: "Find why a Windows service stopped and start it without changing unrelated services.",
        tags: ["service", "services", "startup", "windows", "troubleshooting"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Before you start",
            body: "A service is a background program that provides a Windows or application feature. Use the exact service name when troubleshooting. Do not change services just because they are stopped: some services are designed to run only when needed."
          },
          {
            type: "steps",
            title: "Check the service",
            items: [
              "Open Start, search for Services, and open the Services app as an administrator.",
              "Find the service named in the error message. Read the Status and Startup Type columns.",
              "Open the service properties and note the Service name, Startup type, Log On account, and Dependencies tabs.",
              "From an elevated PowerShell window, check the service's current status. Replace `Spooler` with the actual service name.```Get-Service -Name Spooler```"
            ]
          },
          {
            type: "steps",
            title: "Start or restart it",
            items: [
              "If the service is stopped and should be running, right-click it and select Start.",
              "If the service is running but the application is still failing, save the user's work first, then right-click the service and select Restart.",
              "If the service stops immediately, open its properties and check the Dependencies tab. Start the required dependency services first.",
              "If the service should start after every reboot, set Startup type to Automatic or Automatic (Delayed Start) only when the application documentation requires it.",
              "If you prefer PowerShell, start the service with its exact service name.```Start-Service -Name Spooler```"
            ]
          },
          {
            type: "steps",
            title: "Find the reason it stopped",
            items: [
              "Open Event Viewer, expand Windows Logs, and select System.",
              "Look for Service Control Manager errors at the time the service stopped. Record the event ID and the full error message.",
              "Check the application log and the service's installation or configuration files for a more specific error.",
              "If the service fails after a configuration or software change, undo only that known change or use the application's documented repair procedure."
            ]
          },
          {
            type: "callout",
            variant: "danger",
            body: "Do not set every service to Automatic or restart critical services repeatedly. Incorrect service changes can prevent Windows or applications from starting."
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
            body: "This guide uses `ctug.local` as an example domain. It assumes the Windows Server is a domain controller and provides DNS. Replace the example server IP with the real IP address of your Windows Server."
          },
          {
            type: "steps",
            title: "Check the Windows Server",
            items: [
              "On the Windows Server, open an elevated PowerShell window and run `ipconfig`.",
              "Write down the server's IPv4 address, such as `192.168.1.10`. The server should use a fixed IP address so clients can always find it.",
              "Confirm that Active Directory Domain Services and DNS Server are installed and running. The client must be able to use the domain controller's DNS."
            ]
          },
          {
            type: "steps",
            title: "Set the client's DNS server",
            items: [
              "On the client, open the network adapter's IPv4 settings.",
              "Set the Preferred DNS server to the Windows Server's IP address, such as `192.168.1.10`.",
              "Do not use a public DNS server as the client's primary DNS. Domain computers need to use the domain controller's DNS to find `ctug.local`.",
              "Open an elevated PowerShell window on the client and refresh its network settings.```ipconfig /flushdns\nipconfig /renew```"
            ]
          },
          {
            type: "steps",
            title: "Test the connection",
            items: [
              "Test the server's network address. Replace the example IP with your server's IP.```ping 192.168.1.10```",
              "Test whether the client can find the domain.```nslookup ctug.local```",
              "Find a domain controller for the domain.```nltest /dsgetdc:ctug.local```",
              "If the IP ping works but `nslookup` or `nltest` fails, fix DNS before trying to join the domain."
            ]
          },
          {
            type: "steps",
            title: "Join the client to the domain",
            items: [
              "On the client, open Settings, select System, and select About.",
              "Select Advanced system settings, open the Computer Name tab, and select Change.",
              "Select Domain and enter `ctug.local`.",
              "Enter domain administrator or delegated credentials when prompted.",
              "Restart the client, then sign in with a domain account such as `CTUG\\jsmith` or `jsmith@ctug.local`."
            ]
          },
          {
            type: "steps",
            title: "Repair a client that was already joined",
            items: [
              "Check that the client's date, time, and time zone match the domain. A large time difference can prevent authentication.",
              "Sign in with an administrator account, open elevated PowerShell, and test the computer's secure channel.```Test-ComputerSecureChannel -Verbose```",
              "If the test reports a problem, repair the secure channel.```Test-ComputerSecureChannel -Repair```",
              "If repair fails, sign in with a local administrator account, join the client to a temporary workgroup, restart it, and join `ctug.local` again."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not point a domain client directly to Google DNS or another public DNS server. The client may reach the internet but still fail to locate Active Directory."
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
        summary: "Create a domain security group and use it to manage shared-folder access.",
        tags: ["security group", "active directory", "permissions", "ntfs", "file share"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Why use a security group",
            body: "A security group lets you assign access to a group instead of managing permissions for every user separately. For example, you can add users to `CTUG-Sales-Modify` and grant that group Modify access to the Sales folder."
          },
          {
            type: "steps",
            title: "Create the group",
            items: [
              "Open Server Manager, select Tools, and open Active Directory Users and Computers.",
              "Expand your domain and select the OU where your organization keeps security groups. If there is no suitable OU, ask your administrator before creating one.",
              "Right-click the OU, select New, and then select Group.",
              "Enter a clear name, such as `CTUG-Sales-Modify`.",
              "Select Global for Group scope and Security for Group type, then select OK.",
              "Open the group properties and add a short description explaining which resource the group controls."
            ]
          },
          {
            type: "steps",
            title: "Add users to the group",
            items: [
              "Open the group properties and select the Members tab.",
              "Select Add, enter a user's name, select Check Names, and select OK.",
              "Repeat for each approved user, then select Apply.",
              "Add users to groups based on their job access. Do not add every user to an administrator group."
            ]
          },
          {
            type: "steps",
            title: "Give the group access to a shared folder",
            items: [
              "On the file server, right-click the folder, select Properties, and open the Sharing tab.",
              "Select Advanced Sharing, select Share this folder, and open Permissions.",
              "Add the security group, remove broad access that is not required, and grant only the needed share permission, such as Read or Change.",
              "Open the Security tab and add the same group with the required NTFS permission. Use Modify for users who need to create, edit, and delete files.",
              "Select Apply and OK. Test the folder using a normal user account that belongs to the group."
            ]
          },
          {
            type: "steps",
            title: "Confirm that access works",
            items: [
              "Have the user sign out and sign back in so Windows refreshes the user's group membership.",
              "Open the share using a path such as `\\\\SERVER01\\Sales`.",
              "If access is denied, check both the Share and Security tabs. Network access uses the more restrictive result from the two permission sets.",
              "From the user's computer, run `whoami /groups` to confirm that the new group is in the user's logon token."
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
            body: "You need permission to reset passwords in the user's domain. This guide uses Active Directory Users and Computers and applies to domain users, not local accounts."
          },
          {
            type: "steps",
            title: "Reset the password",
            items: [
              "On a domain controller or an administrator computer, open Server Manager, select Tools, and open Active Directory Users and Computers.",
              "Expand your domain and open the OU that contains the user.",
              "Right-click the user account and select Reset Password.",
              "Enter a temporary password that meets the domain's password requirements, then enter it again to confirm.",
              "Leave User must change password at next logon selected so the user can choose a private password.",
              "Select Unlock the user's account if it is locked out, then select OK."
            ]
          },
          {
            type: "steps",
            title: "Check the account",
            items: [
              "Open the user's properties and select the Account tab.",
              "Confirm that Account is disabled is not selected.",
              "Check the account expiration setting. If the account should not expire, select Never under Account expires only according to your organization's policy.",
              "Select Apply, then select OK."
            ]
          },
          {
            type: "steps",
            title: "Help the user sign in",
            items: [
              "Give the temporary password to the user through an approved secure channel. Do not send it in a normal email or chat message.",
              "Tell the user to sign in with the domain format, such as `CTUG\\jsmith` or `jsmith@ctug.local`.",
              "The user should change the temporary password when Windows prompts them.",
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
            body: "Resetting a password does not automatically add the user to groups or grant access to files. Check group membership separately if the user can sign in but cannot access a resource."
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
