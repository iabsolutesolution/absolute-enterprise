<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// 배경 사진은 출처 표기 의무가 없는 Unsplash 사진만 사용 (image가 없으면 단색)
const tiles = [
  { to: '/about', title: 'home.tileAbout', en: 'ABOUT US', image: '/images/hero-factory.jpg', icon: 'building' },
  { to: '/support#quote', title: 'home.tileQuote', en: 'QUOTE & CONSULT', image: '/images/product-custom.jpg', icon: 'headset' },
  { to: '/tech/grades', title: 'home.tileGrades', en: 'GRADE GUIDE', image: null, icon: 'table' },
  { to: '/board?category=docs', title: 'home.tileDocs', en: 'DOWNLOADS', image: '/images/hero-warehouse.jpg', icon: 'download' }
]
</script>

<template>
  <section class="tiles-section">
    <div class="container tiles">
      <RouterLink
        v-for="tile in tiles"
        :key="tile.to"
        :to="tile.to"
        class="tile"
        :style="tile.image ? { backgroundImage: `url(${tile.image})` } : null"
      >
        <span class="bar" />
        <strong>{{ t(tile.title) }}</strong>
        <small>{{ tile.en }}</small>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <template v-if="tile.icon === 'building'">
            <path d="M4 21V5l8-3v19M12 8h8v13M8 9h1M8 13h1M8 17h1M16 12h1M16 16h1M2 21h20" />
          </template>
          <template v-else-if="tile.icon === 'headset'">
            <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19a4 4 0 0 1-4 3h-1" />
          </template>
          <template v-else-if="tile.icon === 'table'">
            <path d="M3 5h18v14H3zM3 10h18M3 15h18M9 5v14" />
          </template>
          <template v-else>
            <path d="M12 4v11M7 10l5 5 5-5M4 20h16" />
          </template>
        </svg>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.tiles-section {
  background: var(--color-bg-soft);
  padding: 56px 0;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.tile {
  position: relative;
  height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #fff;
  background-color: var(--color-navy-2);
  background-size: cover;
  background-position: center;
  overflow: hidden;
}

.tile::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(11, 23, 48, 0.6);
  transition: background 0.3s;
}

.tile:hover::before {
  background: rgba(30, 58, 138, 0.75);
}

.tile > * {
  position: relative;
}

.bar {
  width: 22px;
  height: 2px;
  background: #fff;
  margin-bottom: 14px;
}

strong {
  font-size: 24px;
}

small {
  font-size: 12px;
  letter-spacing: 3px;
  color: #cbd5e1;
  margin-top: 2px;
}

svg {
  width: 40px;
  height: 40px;
  margin-top: 22px;
  transition: transform 0.3s;
}

.tile:hover svg {
  transform: translateY(-4px);
}

@media (max-width: 900px) {
  .tiles {
    grid-template-columns: repeat(2, 1fr);
  }

  .tile {
    height: 200px;
  }
}

@media (max-width: 600px) {
  .tiles-section {
    padding: 32px 0;
  }

  .tiles {
    gap: 10px;
  }

  .tile {
    height: 150px;
  }

  strong {
    font-size: 17px;
  }

  small {
    font-size: 10px;
    letter-spacing: 1px;
  }

  svg {
    width: 28px;
    height: 28px;
    margin-top: 10px;
  }
}
</style>
