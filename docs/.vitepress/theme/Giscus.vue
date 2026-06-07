<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, watch } from 'vue';
import { useRoute } from 'vitepress';

const route = useRoute();
const containerId = 'giscus-container';
const placeholderRepo = '你的用户名/你的仓库名';

const config = {
  repo: placeholderRepo,
  repoId: '请替换为你的 repoId',
  category: 'General',
  categoryId: '请替换为你的 categoryId',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'top',
  theme: 'preferred_color_scheme',
  lang: 'zh-CN',
};

const isConfigured = computed(() => {
  return (
    config.repo !== placeholderRepo &&
    !config.repoId.includes('请替换') &&
    !config.categoryId.includes('请替换')
  );
});

const isArticlePage = computed(() => route.path.startsWith('/posts/') && route.path !== '/posts/');
const isClient = typeof document !== 'undefined';

function clearContainer() {
  if (!isClient) {
    return;
  }

  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = '';
  }
}

function mountScript() {
  if (!isClient) {
    return;
  }

  const container = document.getElementById(containerId);
  if (!container || !isConfigured.value || !isArticlePage.value) {
    return;
  }

  clearContainer();

  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-repo', config.repo);
  script.setAttribute('data-repo-id', config.repoId);
  script.setAttribute('data-category', config.category);
  script.setAttribute('data-category-id', config.categoryId);
  script.setAttribute('data-mapping', config.mapping);
  script.setAttribute('data-strict', config.strict);
  script.setAttribute('data-reactions-enabled', config.reactionsEnabled);
  script.setAttribute('data-emit-metadata', config.emitMetadata);
  script.setAttribute('data-input-position', config.inputPosition);
  script.setAttribute('data-theme', config.theme);
  script.setAttribute('data-lang', config.lang);
  script.setAttribute('data-loading', 'lazy');
  container.appendChild(script);
}

watch(
  () => route.path,
  async () => {
    await nextTick();
    mountScript();
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  clearContainer();
});
</script>

<template>
  <div v-if="isArticlePage" class="giscus-wrapper">
    <div
      v-if="!isConfigured"
      class="giscus-placeholder"
    >
      已预留 Giscus 评论区域。把 theme/Giscus.vue 中的 repo、repoId 和 categoryId
      替换成你的仓库配置后即可启用评论。
    </div>
    <div v-else :id="containerId" />
  </div>
</template>
