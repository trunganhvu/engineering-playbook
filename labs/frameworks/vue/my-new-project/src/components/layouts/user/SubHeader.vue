<template>
  <!-- BEGIN: Subheader -->
  <div class="m-subheader ">
    <div class="d-flex align-items-center">
      <div class="mr-auto" v-if="titlePage">
        <h3 class="m-subheader__title m-subheader__title--separator">{{ titlePage }}</h3>
        <ul class="m-subheader__breadcrumbs m-nav m-nav--inline">
          <li class="m-nav__item m-nav__item--home">
            <a href="#" class="m-nav__link m-nav__link--icon">
              <i class="m-nav__link-icon la la-home"></i>
            </a>
          </li>
          <li class="m-nav__separator">-</li>
          <li class="m-nav__item">
            <a href="" class="m-nav__link">
              <span class="m-nav__link-text">Hỗ trợ</span>
            </a>
          </li>
          <li class="m-nav__separator">-</li>
          <li class="m-nav__item">
            <a href="" class="m-nav__link">
              <span class="m-nav__link-text">Đi chung xe</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </div>
  <!-- END: Subheader -->
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';

// Route
const route = useRoute();

// Reactive state
const titlePage = ref(null);

// Lifecycle hooks
onMounted(() => {
  if (route.path.includes('/home')) {
    titlePage.value = 'Trang chủ';
  } else if (route.path.includes('/user/register')) {
    titlePage.value = 'Tạo tài khoản';
  }
});
</script>

<style scoped>
/* No styles defined */
</style>