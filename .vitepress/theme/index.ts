import EnglishEdition from './EnglishEdition.vue'
import HomeCatalogAction from './HomeCatalogAction.vue'
import RecommendedReading from './RecommendedReading.vue'
import GettingStartedTopic from './GettingStartedTopic.vue'
import ArchitectureGallery from './ArchitectureGallery.vue'
import ArticleReadingBrief from './ArticleReadingBrief.vue'
import ReadingDirectory from './ReadingDirectory.vue'
import DirectoryMenu from './DirectoryMenu.vue'
import RecentArticles from './RecentArticles.vue'
import SiteAnalytics from './SiteAnalytics.vue'
import OpenEtfTopic from './OpenEtfTopic.vue'
import OpenEtfTopicEntry from './OpenEtfTopicEntry.vue'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import type { Theme } from 'vitepress'
import ChapterCatalog from './ChapterCatalog.vue'
import FlagshipEntry from './FlagshipEntry.vue'
import ContinueReading from './ContinueReading.vue'
import HomeReaderTabs from './HomeReaderTabs.vue'
import HomeCuratedReading from './HomeCuratedReading.vue'
import HomeOverview from './HomeOverview.vue'
import PanoramaSeries from './PanoramaSeries.vue'
import FinanceTopic from './FinanceTopic.vue'
import ArticleContext from './ArticleContext.vue'
import ArticleProvenance from './ArticleProvenance.vue'
import PanoramaViewer from './PanoramaViewer.vue'
import OpenSourceBridge from './OpenSourceBridge.vue'
import ReadingTracker from './ReadingTracker.vue'
import StarLink from './StarLink.vue'
import ArticleStar from './ArticleStar.vue'
import WeChatFollow from './WeChatFollow.vue'
import LanguagePreference from './LanguagePreference.vue'
import DiagramZoom from './DiagramZoom.vue'
import LearningPathNav from './LearningPathNav.vue'
import './custom.css'
import './home-layout.css'
import './navigation-layout.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'home-hero-info-after': () => h(HomeCatalogAction),
    'nav-bar-content-after': () => [h(DirectoryMenu), h(LanguagePreference), h(StarLink, { class: 'nav-star-link' })],
    'nav-screen-content-before': () => h(ReadingDirectory),
    'doc-before': () => [h(EnglishEdition), h(ArticleProvenance), h(ArticleContext)],
    'doc-footer-before': () => [h(ArticleStar), h(WeChatFollow, { articleOnly: true })],
    'layout-bottom': () => [h(ReadingTracker), h(SiteAnalytics), h(DiagramZoom)]
  }),
  enhanceApp({ app }) {
    app.component('GettingStartedTopic', GettingStartedTopic)
    app.component('ArchitectureGallery', ArchitectureGallery)
    app.component('ArticleReadingBrief', ArticleReadingBrief)
    app.component('RecentArticles', RecentArticles)
    app.component('LearningPathNav', LearningPathNav)
    app.component('WeChatFollow', WeChatFollow)
    app.component('OpenEtfTopic', OpenEtfTopic)
    app.component('OpenEtfTopicEntry', OpenEtfTopicEntry)
    app.component('ChapterCatalog', ChapterCatalog)
    app.component('FlagshipEntry', FlagshipEntry)
    app.component('ContinueReading', ContinueReading)
    app.component('HomeOverview', HomeOverview)
    app.component('HomeReaderTabs', HomeReaderTabs)
    app.component('HomeCuratedReading', HomeCuratedReading)
    app.component('RecommendedReading', RecommendedReading)
    app.component('PanoramaSeries', PanoramaSeries)
    app.component('FinanceTopic', FinanceTopic)
    app.component('OpenSourceBridge', OpenSourceBridge)
    app.component('PanoramaViewer', PanoramaViewer)
  }
} satisfies Theme



