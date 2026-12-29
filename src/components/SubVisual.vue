<script setup>
defineProps({
  title: { type: String, required: true },
  image: { type: String, default: '/images/hero-factory.jpg' }
})
</script>

<template>
  <div class="sub-visual" :style="{ backgroundImage: `url(${image})` }">
    <h1>{{ title }}</h1>
  </div>
</template>

<style scoped>
.sub-visual {
  height: 220px;
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sub-visual::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
}

h1 {
  position: relative;
  color: #fff;
  font-size: 34px;
  letter-spacing: 2px;
}

@media (max-width: 600px) {
  .sub-visual {
    height: 150px;
  }

  h1 {
    font-size: 24px;
    letter-spacing: 1px;
  }
}
</style>
