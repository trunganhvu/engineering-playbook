<template>
  <div class="home-container">
    <!-- Hero Banner -->
    <div class="hero-section">
      <Carousel :value="bannerItems" :numVisible="1" :numScroll="1" :circular="true" :autoplayInterval="5000">
        <template #item="slotProps">
          <div class="hero-item">
            <div class="hero-content">
              <h2 class="hero-title">{{ slotProps.data.title }}</h2>
              <p class="hero-description">{{ slotProps.data.description }}</p>
              <Button :label="slotProps.data.buttonText" class="p-button-rounded" />
            </div>
            <img :src="slotProps.data.image" :alt="slotProps.data.title" class="hero-image" />
          </div>
        </template>
      </Carousel>
    </div>

    <!-- Services Section -->
    <div class="section services-section">
      <h2 class="section-title">Our Services</h2>
      
      <div class="grid">
        <div v-for="(service, index) in services" :key="index" class="col-12 md:col-6 lg:col-3">
          <Card class="service-card">
            <template #header>
              <div class="service-icon">
                <i :class="service.icon"></i>
              </div>
            </template>
            <template #title>
              {{ service.title }}
            </template>
            <template #content>
              <p>{{ service.description }}</p>
            </template>
            <template #footer>
              <Button label="Learn More" icon="pi pi-arrow-right" class="p-button-text" />
            </template>
          </Card>
        </div>
      </div>
    </div>

    <!-- Features Section -->
    <div class="section features-section">
      <h2 class="section-title">Key Features</h2>
      
      <TabView>
        <TabPanel v-for="(feature, index) in features" :key="index" :header="feature.title">
          <div class="grid align-items-center">
            <div class="col-12 md:col-6">
              <h3>{{ feature.title }}</h3>
              <p>{{ feature.description }}</p>
              <ul class="feature-list">
                <li v-for="(point, i) in feature.points" :key="i">
                  <i class="pi pi-check"></i>
                  <span>{{ point }}</span>
                </li>
              </ul>
              <Button label="Get Started" class="mt-3" />
            </div>
            <div class="col-12 md:col-6">
              <img :src="feature.image" :alt="feature.title" class="feature-image" />
            </div>
          </div>
        </TabPanel>
      </TabView>
    </div>

    <!-- Newsletter Section -->
    <div class="section newsletter-section">
      <Card>
        <template #title>
          <h2>Stay Updated</h2>
        </template>
        <template #content>
          <p>Subscribe to our newsletter to receive the latest updates and promotions.</p>
          <div class="p-inputgroup mt-3">
            <InputText placeholder="Your email address" />
            <Button label="Subscribe" icon="pi pi-envelope" />
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// PrimeVue components
import Carousel from 'primevue/carousel';
import Card from 'primevue/card';
import Button from 'primevue/button';
import TabView from 'primevue/tabview';
import TabPanel from 'primevue/tabpanel';
import InputText from 'primevue/inputtext';

// Banner items
const bannerItems = ref([
  {
    title: 'Cải thiện đáng kể',
    description: 'Đi chung xe tiện lợi với ứng dụng của chúng tôi',
    buttonText: 'Tìm hiểu thêm',
    image: 'http://hi.gocar.my/wp-content/uploads/2018/12/gocar-background-14.jpg'
  },
  {
    title: 'Tiết kiệm chi phí',
    description: 'Giảm chi phí đi lại hàng ngày với dịch vụ đi chung xe',
    buttonText: 'Đăng ký ngay',
    image: 'https://images.unsplash.com/photo-1556122071-e404cb6f31c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'
  },
  {
    title: 'Bảo vệ môi trường',
    description: 'Góp phần giảm khí thải và bảo vệ môi trường',
    buttonText: 'Tham gia ngay',
    image: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'
  }
]);

// Services
const services = ref([
  {
    title: 'Đi chung xe',
    description: 'Kết nối với những người có cùng lộ trình để tiết kiệm chi phí và thời gian.',
    icon: 'pi pi-car'
  },
  {
    title: 'Đặt xe nhanh',
    description: 'Đặt xe nhanh chóng với chỉ vài thao tác đơn giản trên ứng dụng.',
    icon: 'pi pi-mobile'
  },
  {
    title: 'Thanh toán dễ dàng',
    description: 'Nhiều phương thức thanh toán an toàn và tiện lợi.',
    icon: 'pi pi-credit-card'
  },
  {
    title: 'Hỗ trợ 24/7',
    description: 'Đội ngũ hỗ trợ khách hàng luôn sẵn sàng giúp đỡ bạn mọi lúc.',
    icon: 'pi pi-comments'
  }
]);

// Features
const features = ref([
  {
    title: 'Tìm chuyến đi',
    description: 'Dễ dàng tìm kiếm và đặt chuyến đi phù hợp với lịch trình của bạn.',
    image: 'https://images.unsplash.com/photo-1486848538113-ce1a4923fbc5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    points: [
      'Tìm kiếm nhanh chóng theo địa điểm',
      'Lọc kết quả theo thời gian và giá cả',
      'Xem thông tin chi tiết về chuyến đi',
      'Đặt chỗ trước dễ dàng'
    ]
  },
  {
    title: 'Chia sẻ chuyến đi',
    description: 'Đăng ký chuyến đi của bạn và chia sẻ với những người khác.',
    image: 'https://images.unsplash.com/photo-1515552726023-7125c8d07fb3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    points: [
      'Đăng ký chuyến đi chỉ với vài bước',
      'Thiết lập giá cả linh hoạt',
      'Quản lý yêu cầu đặt chỗ',
      'Nhận thanh toán an toàn'
    ]
  },
  {
    title: 'An toàn & Bảo mật',
    description: 'Chúng tôi ưu tiên sự an toàn và bảo mật cho tất cả người dùng.',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    points: [
      'Xác minh danh tính người dùng',
      'Hệ thống đánh giá và nhận xét',
      'Theo dõi chuyến đi theo thời gian thực',
      'Bảo mật thông tin cá nhân'
    ]
  }
]);
</script>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.section {
  margin-bottom: 4rem;
}

.section-title {
  font-size: 2rem;
  margin-bottom: 2rem;
  text-align: center;
  position: relative;
  padding-bottom: 1rem;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 3px;
  background-color: var(--primary-color, #4e54c8);
}

/* Hero Section */
.hero-section {
  margin-bottom: 4rem;
}

.hero-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 400px;
  padding: 2rem;
  background: linear-gradient(135deg, var(--primary-color, #4e54c8) 0%, var(--primary-color-darker, #2a3990) 100%);
  border-radius: 8px;
  overflow: hidden;
  color: white;
}

.hero-content {
  width: 50%;
  padding-right: 2rem;
}

.hero-title {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.hero-description {
  font-size: 1.1rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.hero-image {
  width: 50%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

/* Services Section */
.service-card {
  height: 100%;
  text-align: center;
  transition: transform 0.3s, box-shadow 0.3s;
}

.service-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.service-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  margin: 0 auto;
  border-radius: 50%;
  background-color: var(--primary-color, #4e54c8);
}

.service-icon i {
  font-size: 2rem;
  color: white;
}

/* Features Section */
.feature-list {
  list-style: none;
  padding: 0;
  margin: 1.5rem 0;
}

.feature-list li {
  display: flex;
  align-items: center;
  margin-bottom: 0.75rem;
}

.feature-list li i {
  color: var(--primary-color, #4e54c8);
  margin-right: 0.5rem;
}

.feature-image {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

/* Newsletter Section */
.newsletter-section {
  max-width: 800px;
  margin: 0 auto 4rem;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .hero-item {
    flex-direction: column;
    height: auto;
    padding: 2rem 1rem;
  }
  
  .hero-content {
    width: 100%;
    padding-right: 0;
    margin-bottom: 2rem;
    text-align: center;
  }
  
  .hero-image {
    width: 100%;
    height: 200px;
  }
  
  .service-card {
    margin-bottom: 1.5rem;
  }
}
</style>