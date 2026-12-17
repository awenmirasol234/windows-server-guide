export const networkingModule = 
  {
    id: "networking",
    title: "Networking",
    summary: "Connectivity, DNS and firewall issues.",
    icon: "network",
    guides: [
      {
        id: "ethernet-connected-no-internet",
        title: "Ethernet connected but no internet",
        summary: "The client has a wired connection but cannot reach the internet.",
        tags: ["ethernet", "internet", "dns", "dhcp", "network"],
        updated: "2026-12-17",
        sections: [
          {
            type: "text",
            title: "Symptoms",
            body: "Windows says Ethernet is connected, but websites and online services do not work. A connected cable proves only that the client can reach the local network. It does not prove that DHCP, the gateway, DNS, or the internet connection is working."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "Check the client's IPv4 address, default gateway, and DNS servers.```ipconfig /all```",
              "Test the default gateway. Replace the example address with the gateway shown by `ipconfig`.```ping 192.168.1.1```",
              "Test internet access without using DNS.```ping 1.1.1.1```",
              "Test whether DNS can find a website.```nslookup example.com```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "If the address starts with `169.254`, renew the DHCP lease. Then check the DHCP server, switch port, and VLAN.```ipconfig /release``` then ```ipconfig /renew```",
              "If the gateway does not respond, check the Ethernet cable, switch port, VLAN, network profile, and gateway. Do not change DNS yet.",
              "If the gateway responds but `ping 1.1.1.1` fails, check the router, firewall, NAT, and internet connection.",
              "If `ping 1.1.1.1` works but `nslookup example.com` fails, set the correct DNS server and clear the DNS cache.```ipconfig /flushdns```",
              "If DNS works but websites still fail, check the browser or system proxy, firewall, content filter, or captive portal."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not change DNS first. DNS cannot fix a missing IP address, an unreachable gateway, or a broken internet connection."
          },
          {
            type: "callout",
            variant: "note",
            body: "Domain-joined clients should use the organization's DNS servers. Do not add public DNS such as `8.8.8.8` or `1.1.1.1` unless your network administrator tells you to."
          },
          {
            type: "callout",
            variant: "solution",
            body: "The connection path is working when the client has a valid address, can reach its gateway, can reach an external IP address and can resolve a hostname."
          }
        ]
      },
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
            body: "Connecting by IP address works, but connecting by name fails with an error such as \"host not found\". This usually means DNS cannot translate the name into an IP address."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "On the client, check which DNS servers are configured.```Get-DnsClientServerAddress -AddressFamily IPv4```",
              "Look up the name using the client's current DNS settings.```Resolve-DnsName server01.contoso.local```",
              "Ask a specific DNS server. Replace the example address with your DNS server. If this works but the previous command fails, the client is using the wrong DNS server.```Resolve-DnsName server01.contoso.local -Server 192.168.1.10```"
            ]
          },
          {
            type: "image",
            alt: "PowerShell window showing a successful Resolve-DnsName lookup",
            caption: "A successful lookup shows the record name, type, and IP address."
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Set the client to use the correct DNS server. If the client uses DHCP, correct the DNS setting on the DHCP server instead.```Set-DnsClientServerAddress -InterfaceAlias \"Ethernet\" -ServerAddresses 192.168.1.10```",
              "Clear old DNS answers from the client cache.```Clear-DnsClientCache```",
              "If no client can resolve names, check the DNS service on the DNS server.```Get-Service DNS```"
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Domain-joined computers should use only your domain's DNS servers. Adding a public DNS server as a backup can cause sign-in and lookup failures."
          },
          {
            type: "callout",
            variant: "solution",
            body: "DNS is fixed when `Resolve-DnsName` returns the correct address without the `-Server` option."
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
              "On the server, confirm that the application is listening. This example uses port 8443.```Get-NetTCPConnection -State Listen -LocalPort 8443```",
              "Check the LocalAddress value. `127.0.0.1` or `::1` means the application accepts only local connections. Change the application settings, not the firewall.",
              "From another computer, test the port.```Test-NetConnection SERVER01 -Port 8443```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "Check which firewall profile the server is using.```Get-NetConnectionProfile```",
              "Allow the port only for the required profile. This example uses the Domain profile.```New-NetFirewallRule -DisplayName \"My App TCP 8443\" -Direction Inbound -Protocol TCP -LocalPort 8443 -Action Allow -Profile Domain```",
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
            body: "If the port is still blocked, check for a firewall between the computers and for firewall rules set by Group Policy."
          }
        ]
      }
    ]
  }
;
