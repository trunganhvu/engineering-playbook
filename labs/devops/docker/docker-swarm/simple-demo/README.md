````markdown
# Docker Swarm Demo (Local Single Node)

## Mục tiêu
Thực hành các khái niệm cơ bản của Docker Swarm trên một máy local:
- Khởi tạo swarm
- Tạo secret
- Deploy service (Nginx)
- Kiểm tra auto-heal
- Scale service
---
## 1. Khởi tạo Swarm

```bash
docker swarm init
````

### Logs
```
Swarm initialized: current node (1qnpy867mgqs1kj9dtgcwkatl) is now a manager.

To add a worker to this swarm, run the following command:

    docker swarm join --token <SWARM_WORKER_JOIN_TOKEN> 192.xxx.xxx.xxx:2377

To add a manager to this swarm, run 'docker swarm join-token manager' and follow the instructions.
```

Kiểm tra node:

```bash
docker node ls
```

---

## 2. Tạo secret

```bash
echo "mypassword123" | docker secret create db_password -
docker secret ls
```
### Logs
```bash
ID                          NAME          DRIVER    CREATED         UPDATED      
ylqemqys1mastlf1clukutrg2   db_password             9 seconds ago   9 seconds ago
```

---

## 3. Tạo service Nginx

```bash
docker service create --name web_demo --replicas 2 -p 8080:80 --secret db_password nginx
```

Kiểm tra service:

```sh
docker service ls
ID             NAME       MODE         REPLICAS   IMAGE          PORTS
5pf34e9keruv   web_demo   replicated   2/2        nginx:latest   *:8080->80/tcp
```

```sh
docker service ps web_demo
ID             NAME         IMAGE          NODE             DESIRED STATE   CURRENT STATE            ERROR     PORTS
lbgl5g8jxu5h   web_demo.1   nginx:latest   docker-desktop   Running         Running 28 seconds ago
yvet3sce5h09   web_demo.2   nginx:latest   docker-desktop   Running         Running 28 seconds ago
```

Truy cập trình duyệt: [http://localhost:8080](http://localhost:8080)

---

## 4. Kiểm tra auto-heal

Liệt kê container đang chạy:

```bash
docker ps
```

Kill một container:

```bash
docker rm -f <container_id>
```

Kiểm tra lại:

```bash
docker service ps web_demo
```

Swarm sẽ tự khởi động lại container bị mất.

---

## 5. Kiểm tra secret trong container

```bash
docker exec -it <container_id> /bin/bash
cat /run/secrets/db_password
```

---

## 6. Scale service

```bash
docker service scale web_demo=5
docker service ps web_demo
```

---

## 7. Dọn dẹp

```bash
docker service rm web_demo
docker secret rm db_password
docker swarm leave --force
```

---

## Tóm tắt

* Swarm cho phép quản lý container theo service.
* Secret giúp lưu thông tin nhạy cảm an toàn.
* Auto-heal đảm bảo container luôn được khởi động lại khi lỗi.
* Scale giúp tăng số lượng container nhanh chóng.

```
