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
            body: "Windows reports that Ethernet is connected, but websites and online services do not work. A connected cable only proves that the client can communicate with the local network; it does not prove that DHCP, the gateway, DNS or the internet connection is working."
          },
          {
            type: "steps",
            title: "Find the cause",
            items: [
              "Check the client's IPv4 address, default gateway and DNS servers.```ipconfig /all```",
              "Test the default gateway from the client, replacing the address with the gateway shown by `ipconfig`.```ping 192.168.1.1```",
              "Test internet access without DNS.```ping 1.1.1.1```",
              "Test DNS name resolution.```nslookup example.com```"
            ]
          },
          {
            type: "steps",
            title: "Fix it",
            items: [
              "If the client has an address beginning with `169.254`, renew its DHCP lease and check the DHCP server, switch port and VLAN.```ipconfig /release``` then ```ipconfig /renew```",
              "If the gateway does not respond, check the Ethernet cable, switch port, VLAN, client network profile and default gateway. Do not change DNS yet.",
              "If the gateway responds but `ping 1.1.1.1` fails, check the router, firewall, NAT and upstream internet connection.",
              "If `ping 1.1.1.1` works but `nslookup example.com` fails, configure the correct DNS server and clear the cache.```ipconfig /flushdns```",
              "If DNS works but websites still fail, check the browser or system proxy and any firewall, content filter or captive portal."
            ]
          },
          {
            type: "callout",
            variant: "warning",
            body: "Do not change DNS as the first step. DNS cannot fix a missing IP address, an unreachable gateway or a broken internet uplink."
          },
          {
            type: "callout",
            variant: "note",
            body: "Domain-joined clients should use the organization's DNS servers. Do not add public DNS such as `8.8.8.8` or `1.1.1.1` unless your network administrator requires it."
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
;
