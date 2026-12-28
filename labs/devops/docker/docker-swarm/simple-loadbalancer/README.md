# Docker Swarm Load Balancer Demo

## Mục tiêu

Demo sử dụng **Docker Swarm** để triển khai **Nginx làm Load Balancer** phân phối yêu cầu đến hai backend service (`app1` và `app2`).
Tất cả chạy trên cùng một máy (single-node swarm).

Cấu trúc:

```
Client → Nginx (LB) → app1
                     → app2
```

---

## 1. Khởi tạo Swarm (nếu chưa có)

```bash
docker swarm init
```

---

## 2. Tạo network overlay cho các service

```bash
docker network create --driver overlay demo-net
```

---

## 3. Tạo 2 backend service

```bash
docker service create --name app1 --network demo-net --replicas 1 hashicorp/http-echo -text="Hello from app1"
docker service create --name app2 --network demo-net --replicas 1 hashicorp/http-echo -text="Hello from app2"
```

Hai service này đơn giản chỉ phản hồi chuỗi text khác nhau, mô phỏng backend độc lập.

---

## 4. Tạo file cấu hình nginx.conf

Tạo file `nginx.conf` trong thư mục hiện tại với nội dung:

```nginx
events {}

http {
    upstream backend {
        server app1:5678;
        server app2:5678;
    }

    server {
        listen 80;
        location / {
            proxy_pass http://backend;
        }
    }
}
```

`hashicorp/http-echo` mặc định lắng nghe tại port `5678`.

---

## 5. Tạo service Nginx làm Load Balancer

```bash
docker service create --name nginx-lb --network demo-net --replicas 1 -p 8080:80 --mount type=bind,source=$(pwd)/nginx.conf,target=/etc/nginx/nginx.conf,readonly nginx:alpine
```

Service này expose port 8080 ra ngoài, proxy các request đến `app1` và `app2`.

---

## 6. Kiểm tra và test

Xem danh sách service:

```bash
docker service ls
```

Truy cập:

```
http://localhost:8080
```

Hoặc kiểm tra luân phiên phản hồi (PowerShell):

```powershell
for ($i = 1; $i -le 6; $i++) { curl http://localhost:8080 }
```

Kết quả luân phiên:

```
StatusCode        : 200
StatusDescription : OK
Content           : Hello from app2
...
StatusCode        : 200
StatusDescription : OK
Content           : Hello from app1
...
StatusCode        : 200
StatusDescription : OK
Content           : Hello from app2
...
StatusCode        : 200
StatusDescription : OK
Content           : Hello from app1
```

---

## 7. Dọn dẹp môi trường

```bash
docker service rm nginx-lb app1 app2
docker network rm demo-net
docker swarm leave --force
```

---

## Ghi chú

* `nginx-lb` đóng vai trò load balancer lớp 7 (HTTP).
* `app1`, `app2` là backend đơn giản, có thể thay bằng Spring Boot hoặc Tomcat thật.
* `demo-net` là overlay network cho phép container giao tiếp trong Swarm.
