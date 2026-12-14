import socket, ssl, sys, time

# Time each phase of one HTTPS request: DNS, TCP, TLS, first byte.
host = sys.argv[1] if len(sys.argv) > 1 else "example.com"
ms = lambda a, b: f"{(b - a) * 1000:7.1f} ms"

t0 = time.perf_counter()
ip = socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)[0][4][0]      # DNS
t1 = time.perf_counter()
sock = socket.create_connection((ip, 443), timeout=10)                    # TCP handshake
t2 = time.perf_counter()
tls = ssl.create_default_context().wrap_socket(sock, server_hostname=host)  # TLS handshake + cert check
t3 = time.perf_counter()
tls.sendall(f"GET / HTTP/1.1\r\nHost: {host}\r\nUser-Agent: protocol-lab/1\r\nConnection: close\r\n\r\n".encode())
first = tls.recv(4096)                                                    # wait for the first bytes
t4 = time.perf_counter()

cert = tls.getpeercert()
print(f"host {host}  ->  ip {ip}  (port {tls.getpeername()[1]}, my side {tls.getsockname()[1]})")
print(f"DNS lookup      {ms(t0, t1)}")
print(f"TCP connect     {ms(t1, t2)}   <- about 1 round trip")
print(f"TLS handshake   {ms(t2, t3)}   <- {tls.version()}, {tls.cipher()[0]}")
print(f"First byte      {ms(t3, t4)}   <- 1 round trip + server time")
print(f"Total           {ms(t0, t4)}")
print("cert for        ", [v for k, v in cert.get("subjectAltName", ())][:3])
print("cert expires    ", cert["notAfter"])
print("status line     ", first.split(b"\r\n")[0].decode())
tls.close()
