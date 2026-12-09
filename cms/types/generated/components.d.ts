import type { Schema, Struct } from '@strapi/strapi';

export interface SharedFeatureItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_feature_items';
  info: {
    displayName: 'Feature Item';
  };
  attributes: {
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    icon: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.CustomField<'global::icon'>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_links';
  info: {
    displayName: 'Link';
  };
  attributes: {
    icon: Schema.Attribute.String &
      Schema.Attribute.CustomField<'global::icon'>;
    isExternal: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    modal: Schema.Attribute.Relation<'manyToOne', 'api::modal.modal'>;
    page: Schema.Attribute.Relation<'oneToOne', 'api::page.page'>;
    url: Schema.Attribute.String;
  };
}

export interface SharedModalDisplay extends Struct.ComponentSchema {
  collectionName: 'components_shared_modal_displays';
  info: {
    displayName: 'Modal Display';
  };
  attributes: {
    desktopAnimation: Schema.Attribute.Enumeration<
      ['none', 'fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'fade'>;
    desktopSize: Schema.Attribute.Enumeration<
      ['sm', 'md', 'lg', 'fullscreen']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'md'>;
    mobileAnimation: Schema.Attribute.Enumeration<
      ['none', 'fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'slide-up'>;
    mobileSize: Schema.Attribute.Enumeration<['sm', 'md', 'lg', 'fullscreen']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'fullscreen'>;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    displayName: 'SEO';
  };
  attributes: {
    canonicalUrl: Schema.Attribute.String;
    metaDescription: Schema.Attribute.Text &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 60;
      }>;
    noIndex: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    ogImage: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedSlideItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_slide_items';
  info: {
    displayName: 'Slide Item';
  };
  attributes: {
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.String;
    icon: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.CustomField<'global::icon'>;
    imageAlt: Schema.Attribute.String & Schema.Attribute.Required;
    imageUrl: Schema.Attribute.String & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface TranslationsCommon extends Struct.ComponentSchema {
  collectionName: 'components_translations_common';
  info: {
    displayName: 'Common Translations';
  };
  attributes: {
    apply: Schema.Attribute.Text & Schema.Attribute.Required;
    breadcrumbs: Schema.Attribute.Text & Schema.Attribute.Required;
    cancel: Schema.Attribute.Text & Schema.Attribute.Required;
    change: Schema.Attribute.Text & Schema.Attribute.Required;
    clear: Schema.Attribute.Text & Schema.Attribute.Required;
    colorChoose: Schema.Attribute.Text & Schema.Attribute.Required;
    colorSelect: Schema.Attribute.Text & Schema.Attribute.Required;
    createStudyCards: Schema.Attribute.Text & Schema.Attribute.Required;
    dataLoadError: Schema.Attribute.Text & Schema.Attribute.Required;
    editProfile: Schema.Attribute.Text & Schema.Attribute.Required;
    error: Schema.Attribute.Text & Schema.Attribute.Required;
    flashcardLearning: Schema.Attribute.Text & Schema.Attribute.Required;
    landing: Schema.Attribute.Text & Schema.Attribute.Required;
    logout: Schema.Attribute.Text & Schema.Attribute.Required;
    menu: Schema.Attribute.Text & Schema.Attribute.Required;
    modalClose: Schema.Attribute.Text & Schema.Attribute.Required;
    modalDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    modalError: Schema.Attribute.Text & Schema.Attribute.Required;
    modalLoading: Schema.Attribute.Text & Schema.Attribute.Required;
    modalRetry: Schema.Attribute.Text & Schema.Attribute.Required;
    newSet: Schema.Attribute.Text & Schema.Attribute.Required;
    openSidebar: Schema.Attribute.Text & Schema.Attribute.Required;
    people: Schema.Attribute.Text & Schema.Attribute.Required;
    profile: Schema.Attribute.Text & Schema.Attribute.Required;
    profileLoading: Schema.Attribute.Text & Schema.Attribute.Required;
    projectLinks: Schema.Attribute.Text & Schema.Attribute.Required;
    refresh: Schema.Attribute.Text & Schema.Attribute.Required;
    retry: Schema.Attribute.Text & Schema.Attribute.Required;
    retryAgain: Schema.Attribute.Text & Schema.Attribute.Required;
    save: Schema.Attribute.Text & Schema.Attribute.Required;
    select: Schema.Attribute.Text & Schema.Attribute.Required;
    sets: Schema.Attribute.Text & Schema.Attribute.Required;
    studyMode: Schema.Attribute.Text & Schema.Attribute.Required;
    studySpace: Schema.Attribute.Text & Schema.Attribute.Required;
    topics: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsCreateSet extends Struct.ComponentSchema {
  collectionName: 'components_translations_create_set';
  info: {
    displayName: 'Create Set Translations';
  };
  attributes: {
    cardFormAppearance: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormBackgroundColorDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormBackgroundColorLabel: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionImageDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionImageLabel: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormDefinitionPlaceholder: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDelete: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormHintDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormHintLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormHintPlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormMoveDown: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormMoveUp: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormNumber: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormSubtitle: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermImageDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormTermImageLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermPlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTextColorDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormTextColorLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    create: Schema.Attribute.Text & Schema.Attribute.Required;
    csvAnd: Schema.Attribute.Text & Schema.Attribute.Required;
    csvColumnsPrefix: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorFormat: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorHeaders: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorQuotes: Schema.Attribute.Text & Schema.Attribute.Required;
    csvExport: Schema.Attribute.Text & Schema.Attribute.Required;
    csvImport: Schema.Attribute.Text & Schema.Attribute.Required;
    csvReplaces: Schema.Attribute.Text & Schema.Attribute.Required;
    csvTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    csvToastCount: Schema.Attribute.Text & Schema.Attribute.Required;
    csvToastError: Schema.Attribute.Text & Schema.Attribute.Required;
    csvToastImported: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersLevelSearch: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersTopicSearch: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsAdd: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsCount: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    formChangesReady: Schema.Attribute.Text & Schema.Attribute.Required;
    formDescriptionDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    formDescriptionLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    formDescriptionPlaceholder: Schema.Attribute.Text &
      Schema.Attribute.Required;
    formDraftSaved: Schema.Attribute.Text & Schema.Attribute.Required;
    formEditDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formEditEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    formEditTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelClear: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelError: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    formNameDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formNameLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    formNamePlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    formNewDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formNewEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    formNewTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    formTip: Schema.Attribute.Text & Schema.Attribute.Required;
    formTopicsDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formTopicsError: Schema.Attribute.Text & Schema.Attribute.Required;
    formTopicsLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    toastCreated: Schema.Attribute.Text & Schema.Attribute.Required;
    toastRetryError: Schema.Attribute.Text & Schema.Attribute.Required;
    toastSaveError: Schema.Attribute.Text & Schema.Attribute.Required;
    toastUpdated: Schema.Attribute.Text & Schema.Attribute.Required;
    toastValidationError: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsFeedback extends Struct.ComponentSchema {
  collectionName: 'components_translations_feedback';
  info: {
    displayName: 'Feedback Translations';
  };
  attributes: {
    discard: Schema.Attribute.Text & Schema.Attribute.Required;
    email: Schema.Attribute.Text & Schema.Attribute.Required;
    error: Schema.Attribute.Text & Schema.Attribute.Required;
    invalid: Schema.Attribute.Text & Schema.Attribute.Required;
    message: Schema.Attribute.Text & Schema.Attribute.Required;
    name: Schema.Attribute.Text & Schema.Attribute.Required;
    sending: Schema.Attribute.Text & Schema.Attribute.Required;
    submit: Schema.Attribute.Text & Schema.Attribute.Required;
    success: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsFilePicker extends Struct.ComponentSchema {
  collectionName: 'components_translations_file_picker';
  info: {
    displayName: 'File Picker Translations';
  };
  attributes: {
    deleteConfirm: Schema.Attribute.Text & Schema.Attribute.Required;
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    errorDelete: Schema.Attribute.Text & Schema.Attribute.Required;
    errorList: Schema.Attribute.Text & Schema.Attribute.Required;
    errorUpload: Schema.Attribute.Text & Schema.Attribute.Required;
    libraryDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    libraryEmptyDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    libraryEmptyTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    libraryTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    notSelected: Schema.Attribute.Text & Schema.Attribute.Required;
    open: Schema.Attribute.Text & Schema.Attribute.Required;
    previewActive: Schema.Attribute.Text & Schema.Attribute.Required;
    previewEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    previewNoFile: Schema.Attribute.Text & Schema.Attribute.Required;
    previewPathHint: Schema.Attribute.Text & Schema.Attribute.Required;
    previewUsage: Schema.Attribute.Text & Schema.Attribute.Required;
    selected: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.Text & Schema.Attribute.Required;
    uploadDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    uploadLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    uploadProgress: Schema.Attribute.Text & Schema.Attribute.Required;
    uploadTitle: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsHome extends Struct.ComponentSchema {
  collectionName: 'components_translations_home';
  info: {
    displayName: 'Home Translations';
  };
  attributes: {
    everythingNearby: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    keepPace: Schema.Attribute.Text & Schema.Attribute.Required;
    linkCardsDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    linkCardsTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    linkPeopleDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    linkPeopleTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    linkProfileDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    linkProfileTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    metricPeople: Schema.Attribute.Text & Schema.Attribute.Required;
    metricSets: Schema.Attribute.Text & Schema.Attribute.Required;
    metricTopics: Schema.Attribute.Text & Schema.Attribute.Required;
    quickAccess: Schema.Attribute.Text & Schema.Attribute.Required;
    startLearning: Schema.Attribute.Text & Schema.Attribute.Required;
    summary: Schema.Attribute.Text & Schema.Attribute.Required;
    titleDefault: Schema.Attribute.Text & Schema.Attribute.Required;
    titleNamed: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsLanding extends Struct.ComponentSchema {
  collectionName: 'components_translations_landing';
  info: {
    displayName: 'Landing Translations';
  };
  attributes: {
    ctaShort: Schema.Attribute.Text & Schema.Attribute.Required;
    openCabinet: Schema.Attribute.Text & Schema.Attribute.Required;
    start: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsLearn extends Struct.ComponentSchema {
  collectionName: 'components_translations_learn';
  info: {
    displayName: 'Learn Translations';
  };
  attributes: {
    answer: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormNumber: Schema.Attribute.Text & Schema.Attribute.Required;
    editCard: Schema.Attribute.Text & Schema.Attribute.Required;
    empty: Schema.Attribute.Text & Schema.Attribute.Required;
    fullscreenEnter: Schema.Attribute.Text & Schema.Attribute.Required;
    fullscreenExit: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsAnswerAria: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsControlsAria: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsCorner: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsFlip: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsFlipCard: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsSpace: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsSwipe: Schema.Attribute.Text & Schema.Attribute.Required;
    hintsTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    known: Schema.Attribute.Text & Schema.Attribute.Required;
    knownNext: Schema.Attribute.Text & Schema.Attribute.Required;
    loadErrorDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    loadErrorTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    missed: Schema.Attribute.Text & Schema.Attribute.Required;
    progressEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    progressLearned: Schema.Attribute.Text & Schema.Attribute.Required;
    progressRepeats: Schema.Attribute.Text & Schema.Attribute.Required;
    progressSession: Schema.Attribute.Text & Schema.Attribute.Required;
    progressStep: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsAccuracy: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsAttempts: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsAverage: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsAverageTime: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsCardCount: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsFirstTry: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsHeadingEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsHeadingPerfect: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsHeadingReview: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsMistakes: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsNoMistakes: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsRestart: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsRetryMistakes: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsReviewEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsReviewTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsSummaryEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsSummaryPerfect: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsSummaryReview: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsTime: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsTotalTime: Schema.Attribute.Text & Schema.Attribute.Required;
    showAnswer: Schema.Attribute.Text & Schema.Attribute.Required;
    showTerm: Schema.Attribute.Text & Schema.Attribute.Required;
    speechStart: Schema.Attribute.Text & Schema.Attribute.Required;
    speechStop: Schema.Attribute.Text & Schema.Attribute.Required;
    studyBackToSets: Schema.Attribute.Text & Schema.Attribute.Required;
    studyLearn: Schema.Attribute.Text & Schema.Attribute.Required;
    studyMatch: Schema.Attribute.Text & Schema.Attribute.Required;
    studyModes: Schema.Attribute.Text & Schema.Attribute.Required;
    term: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsLogin extends Struct.ComponentSchema {
  collectionName: 'components_translations_login';
  info: {
    displayName: 'Login Translations';
  };
  attributes: {
    agreementLink: Schema.Attribute.Text & Schema.Attribute.Required;
    agreementPrefix: Schema.Attribute.Text & Schema.Attribute.Required;
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    githubAria: Schema.Attribute.Text & Schema.Attribute.Required;
    google: Schema.Attribute.Text & Schema.Attribute.Required;
    googleAuthFailed: Schema.Attribute.Text & Schema.Attribute.Required;
    googleStateInvalid: Schema.Attribute.Text & Schema.Attribute.Required;
    metricLive: Schema.Attribute.Text & Schema.Attribute.Required;
    metricQuizzes: Schema.Attribute.Text & Schema.Attribute.Required;
    metricSync: Schema.Attribute.Text & Schema.Attribute.Required;
    openSource: Schema.Attribute.Text & Schema.Attribute.Required;
    secure: Schema.Attribute.Text & Schema.Attribute.Required;
    showcaseDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    showcaseTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    telegramAria: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsMatch extends Struct.ComponentSchema {
  collectionName: 'components_translations_match';
  info: {
    displayName: 'Match Translations';
  };
  attributes: {
    definitions: Schema.Attribute.Text & Schema.Attribute.Required;
    emptyAction: Schema.Attribute.Text & Schema.Attribute.Required;
    emptyDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    emptyTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    feedbackChoosePair: Schema.Attribute.Text & Schema.Attribute.Required;
    feedbackError: Schema.Attribute.Text & Schema.Attribute.Required;
    feedbackRoundComplete: Schema.Attribute.Text & Schema.Attribute.Required;
    feedbackStart: Schema.Attribute.Text & Schema.Attribute.Required;
    feedbackSuccess: Schema.Attribute.Text & Schema.Attribute.Required;
    intro: Schema.Attribute.Text & Schema.Attribute.Required;
    keyboardHint: Schema.Attribute.Text & Schema.Attribute.Required;
    loadErrorDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    loadErrorTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    loading: Schema.Attribute.Text & Schema.Attribute.Required;
    metricsAccuracy: Schema.Attribute.Text & Schema.Attribute.Required;
    metricsMatched: Schema.Attribute.Text & Schema.Attribute.Required;
    metricsMistakes: Schema.Attribute.Text & Schema.Attribute.Required;
    metricsTime: Schema.Attribute.Text & Schema.Attribute.Required;
    nextRound: Schema.Attribute.Text & Schema.Attribute.Required;
    pairsProgress: Schema.Attribute.Text & Schema.Attribute.Required;
    restart: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsContinueLearn: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsPlayAgain: Schema.Attribute.Text & Schema.Attribute.Required;
    resultsTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    round: Schema.Attribute.Text & Schema.Attribute.Required;
    start: Schema.Attribute.Text & Schema.Attribute.Required;
    studyBackToSets: Schema.Attribute.Text & Schema.Attribute.Required;
    studyLearn: Schema.Attribute.Text & Schema.Attribute.Required;
    studyMatch: Schema.Attribute.Text & Schema.Attribute.Required;
    studyModes: Schema.Attribute.Text & Schema.Attribute.Required;
    tileMatched: Schema.Attribute.Text & Schema.Attribute.Required;
    words: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsPeopleGrid extends Struct.ComponentSchema {
  collectionName: 'components_translations_people_grid';
  info: {
    displayName: 'People Grid Translations';
  };
  attributes: {
    count: Schema.Attribute.Text & Schema.Attribute.Required;
    empty: Schema.Attribute.Text & Schema.Attribute.Required;
    error: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsPeopleHero extends Struct.ComponentSchema {
  collectionName: 'components_translations_people_hero';
  info: {
    displayName: 'People Hero Translations';
  };
  attributes: {
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsPitanyachka extends Struct.ComponentSchema {
  collectionName: 'components_translations_pitanyachka';
  info: {
    displayName: 'Pitanyachka Translations';
  };
  attributes: {
    categoryAll: Schema.Attribute.Text & Schema.Attribute.Required;
    categoryDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    categoryTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    connected: Schema.Attribute.Text & Schema.Attribute.Required;
    connecting: Schema.Attribute.Text & Schema.Attribute.Required;
    finishedDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    finishedTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    freeDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    freeTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    generate: Schema.Attribute.Text & Schema.Attribute.Required;
    heroDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    heroEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    heroTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    pass: Schema.Attribute.Text & Schema.Attribute.Required;
    player: Schema.Attribute.Text & Schema.Attribute.Required;
    readingDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    readingTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    restart: Schema.Attribute.Text & Schema.Attribute.Required;
    start: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsProfile extends Struct.ComponentSchema {
  collectionName: 'components_translations_profile';
  info: {
    displayName: 'Profile Translations';
  };
  attributes: {
    avatarDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    avatarLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteAction: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteConfirmLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteConfirmPlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteConfirmPrompt: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteForever: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteModalDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteModalTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteSectionDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteSectionTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    emailDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    firstNameDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    firstNameLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    firstNamePlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    lastNameDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    lastNameLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    lastNamePlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    loadErrorDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    loadErrorTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    save: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsCurrent: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsLastActivity: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsLoadError: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsLogout: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsRevoke: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsRevokeOthers: Schema.Attribute.Text & Schema.Attribute.Required;
    sessionsTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.Text & Schema.Attribute.Required;
    toastDeleted: Schema.Attribute.Text & Schema.Attribute.Required;
    toastDeleteError: Schema.Attribute.Text & Schema.Attribute.Required;
    toastUpdated: Schema.Attribute.Text & Schema.Attribute.Required;
    toastUpdateError: Schema.Attribute.Text & Schema.Attribute.Required;
    validationFirstName: Schema.Attribute.Text & Schema.Attribute.Required;
    validationLastName: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsSetEditForm extends Struct.ComponentSchema {
  collectionName: 'components_translations_set_edit_form';
  info: {
    displayName: 'Set Edit Form Translations';
  };
  attributes: {
    cardFormAppearance: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormBackgroundColorDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormBackgroundColorLabel: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionImageDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionImageLabel: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDefinitionLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormDefinitionPlaceholder: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormDelete: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormHintDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormHintLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormHintPlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormMoveDown: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormMoveUp: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormNumber: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormSubtitle: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermImageDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormTermImageLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTermPlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    cardFormTextColorDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    cardFormTextColorLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    create: Schema.Attribute.Text & Schema.Attribute.Required;
    csvAnd: Schema.Attribute.Text & Schema.Attribute.Required;
    csvColumnsPrefix: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorFormat: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorHeaders: Schema.Attribute.Text & Schema.Attribute.Required;
    csvErrorQuotes: Schema.Attribute.Text & Schema.Attribute.Required;
    csvExport: Schema.Attribute.Text & Schema.Attribute.Required;
    csvImport: Schema.Attribute.Text & Schema.Attribute.Required;
    csvReplaces: Schema.Attribute.Text & Schema.Attribute.Required;
    csvTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    csvToastCount: Schema.Attribute.Text & Schema.Attribute.Required;
    csvToastError: Schema.Attribute.Text & Schema.Attribute.Required;
    csvToastImported: Schema.Attribute.Text & Schema.Attribute.Required;
    editLoadErrorDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    editLoadErrorTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersLevelSearch: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersTopicSearch: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsAdd: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsCount: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    formCardsTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    formChangesReady: Schema.Attribute.Text & Schema.Attribute.Required;
    formDescriptionDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    formDescriptionLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    formDescriptionPlaceholder: Schema.Attribute.Text &
      Schema.Attribute.Required;
    formDraftSaved: Schema.Attribute.Text & Schema.Attribute.Required;
    formEditDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formEditEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    formEditTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelClear: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelError: Schema.Attribute.Text & Schema.Attribute.Required;
    formLevelLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    formLoading: Schema.Attribute.Text & Schema.Attribute.Required;
    formNameDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formNameLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    formNamePlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    formNewDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formNewEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    formNewTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    formTip: Schema.Attribute.Text & Schema.Attribute.Required;
    formTopicsDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    formTopicsError: Schema.Attribute.Text & Schema.Attribute.Required;
    formTopicsLabel: Schema.Attribute.Text & Schema.Attribute.Required;
    toastCreated: Schema.Attribute.Text & Schema.Attribute.Required;
    toastRetryError: Schema.Attribute.Text & Schema.Attribute.Required;
    toastSaveError: Schema.Attribute.Text & Schema.Attribute.Required;
    toastUpdated: Schema.Attribute.Text & Schema.Attribute.Required;
    toastValidationError: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface TranslationsSetsList extends Struct.ComponentSchema {
  collectionName: 'components_translations_sets_list';
  info: {
    displayName: 'Sets List Translations';
  };
  attributes: {
    cardAuthor: Schema.Attribute.Text & Schema.Attribute.Required;
    cardCards: Schema.Attribute.Text & Schema.Attribute.Required;
    cardDelete: Schema.Attribute.Text & Schema.Attribute.Required;
    cardEdit: Schema.Attribute.Text & Schema.Attribute.Required;
    cardEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    cardLearn: Schema.Attribute.Text & Schema.Attribute.Required;
    cardNoDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    cardNoTopics: Schema.Attribute.Text & Schema.Attribute.Required;
    cardTopics: Schema.Attribute.Text & Schema.Attribute.Required;
    create: Schema.Attribute.Text & Schema.Attribute.Required;
    deleteConfirm: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersAllAuthors: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersAllLevels: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersAllTopics: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersApply: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersAuthor: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersAuthorSearch: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersClear: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersClearShort: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersEnglishLevel: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersError: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersLevelSearch: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersName: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersNamePlaceholder: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersTopic: Schema.Attribute.Text & Schema.Attribute.Required;
    filtersTopicSearch: Schema.Attribute.Text & Schema.Attribute.Required;
    gridAllEmptyDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    gridAllEmptyTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    gridAllTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    gridCreateFirst: Schema.Attribute.Text & Schema.Attribute.Required;
    gridErrorDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    gridErrorTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    gridEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    gridFilteredEmptyDescription: Schema.Attribute.Text &
      Schema.Attribute.Required;
    gridFilteredEmptyTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    gridMineEmptyDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    gridMineEmptyTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    gridMineTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    heroDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    heroEyebrow: Schema.Attribute.Text & Schema.Attribute.Required;
    heroTitle: Schema.Attribute.Text & Schema.Attribute.Required;
    scopeAll: Schema.Attribute.Text & Schema.Attribute.Required;
    scopeMine: Schema.Attribute.Text & Schema.Attribute.Required;
    statsAll: Schema.Attribute.Text & Schema.Attribute.Required;
    statsDescribed: Schema.Attribute.Text & Schema.Attribute.Required;
    statsMine: Schema.Attribute.Text & Schema.Attribute.Required;
    statsTopics: Schema.Attribute.Text & Schema.Attribute.Required;
    summaryAll: Schema.Attribute.Text & Schema.Attribute.Required;
    summaryAllEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    summaryFilteredEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
    summaryMine: Schema.Attribute.Text & Schema.Attribute.Required;
    summaryMineEmpty: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface WidgetsCalloutWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_callout_widgets';
  info: {
    displayName: 'Callout Widget';
  };
  attributes: {
    body: Schema.Attribute.Blocks & Schema.Attribute.Required;
    feedbackLink: Schema.Attribute.Component<'shared.link', false>;
    icon: Schema.Attribute.String &
      Schema.Attribute.CustomField<'global::icon'>;
    primaryLink: Schema.Attribute.Component<'shared.link', false>;
    secondaryLink: Schema.Attribute.Component<'shared.link', false>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    variant: Schema.Attribute.Enumeration<
      ['info', 'success', 'warning', 'error']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'info'>;
  };
}

export interface WidgetsCreateSetWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_create_set_widgets';
  info: {
    displayName: 'Create Set Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<'translations.create-set', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsFeatureGridWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_feature_grid_widgets';
  info: {
    displayName: 'Feature Grid Widget';
  };
  attributes: {
    anchor: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.feature-item', true> &
      Schema.Attribute.Required;
    summary: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    tone: Schema.Attribute.Enumeration<['default', 'tinted']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'default'>;
    variant: Schema.Attribute.Enumeration<['cards', 'steps']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'cards'>;
  };
}

export interface WidgetsFeedbackWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_feedback_widgets';
  info: {
    displayName: 'Feedback Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<'translations.feedback', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsHeadingWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_heading_widgets';
  info: {
    displayName: 'Heading Widget';
  };
  attributes: {
    align: Schema.Attribute.Enumeration<['left', 'center']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'left'>;
    eyebrow: Schema.Attribute.String;
    summary: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsHeroWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_hero_widgets';
  info: {
    displayName: 'Hero Widget';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    feedbackLink: Schema.Attribute.Component<'shared.link', false>;
    imageAlt: Schema.Attribute.String & Schema.Attribute.Required;
    imageUrl: Schema.Attribute.String & Schema.Attribute.Required;
    primaryLink: Schema.Attribute.Component<'shared.link', false>;
    secondaryLink: Schema.Attribute.Component<'shared.link', false>;
    summary: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsHomeWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_home_widgets';
  info: {
    displayName: 'Home Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<'translations.home', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsLearnWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_learn_widgets';
  info: {
    displayName: 'Learn Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<'translations.learn', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsLoginWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_login_widgets';
  info: {
    displayName: 'Login Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<'translations.login', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsMatchWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_match_widgets';
  info: {
    displayName: 'Match Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<'translations.match', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsNewsDetailWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_news_detail_widgets';
  info: {
    displayName: 'News Detail Widget';
  };
  attributes: {
    backLabel: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsNewsWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_news_widgets';
  info: {
    displayName: 'News Widget';
  };
  attributes: {
    allNewsLink: Schema.Attribute.Component<'shared.link', false>;
    emptyText: Schema.Attribute.String & Schema.Attribute.Required;
    limit: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 100;
          min: 0;
        },
        number
      > &
      Schema.Attribute.DefaultTo<3>;
    summary: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsPeopleGridWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_people_grid_widgets';
  info: {
    displayName: 'People Grid Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<
      'translations.people-grid',
      false
    > &
      Schema.Attribute.Required;
  };
}

export interface WidgetsPeopleHeroWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_people_hero_widgets';
  info: {
    displayName: 'People Hero Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<
      'translations.people-hero',
      false
    > &
      Schema.Attribute.Required;
  };
}

export interface WidgetsPitanyachkaWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_pitanyachka_widgets';
  info: {
    displayName: 'Pitanyachka Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<
      'translations.pitanyachka',
      false
    > &
      Schema.Attribute.Required;
  };
}

export interface WidgetsProfileWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_profile_widgets';
  info: {
    displayName: 'Profile Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<'translations.profile', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsReviewsWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_reviews_widgets';
  info: {
    displayName: 'Reviews Widget';
  };
  attributes: {
    emptyText: Schema.Attribute.String & Schema.Attribute.Required;
    limit: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 12;
          min: 1;
        },
        number
      > &
      Schema.Attribute.DefaultTo<3>;
    summary: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsRichTextWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_rich_text_widgets';
  info: {
    displayName: 'Rich Text Widget';
  };
  attributes: {
    body: Schema.Attribute.Blocks & Schema.Attribute.Required;
    width: Schema.Attribute.Enumeration<['narrow', 'default', 'full']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'default'>;
  };
}

export interface WidgetsSetEditFormWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_set_edit_form_widgets';
  info: {
    displayName: 'Set Edit Form Widget';
  };
  attributes: {
    translations: Schema.Attribute.Component<
      'translations.set-edit-form',
      false
    > &
      Schema.Attribute.Required;
  };
}

export interface WidgetsSetsListWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_sets_list_widgets';
  info: {
    displayName: 'Sets List Widget';
  };
  attributes: {
    filterDisplay: Schema.Attribute.Component<'shared.modal-display', false>;
    instanceKey: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'sets-list'>;
    translations: Schema.Attribute.Component<'translations.sets-list', false> &
      Schema.Attribute.Required;
  };
}

export interface WidgetsSliderWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_slider_widgets';
  info: {
    displayName: 'Slider Widget';
  };
  attributes: {
    autoplay: Schema.Attribute.Boolean &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<true>;
    eyebrow: Schema.Attribute.String;
    slides: Schema.Attribute.Component<'shared.slide-item', true> &
      Schema.Attribute.Required;
    summary: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsSpotlightWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_spotlight_widgets';
  info: {
    displayName: 'Spotlight Widget';
  };
  attributes: {
    accent: Schema.Attribute.Enumeration<['blue', 'amber', 'green']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'blue'>;
    eyebrow: Schema.Attribute.String;
    imageAlt: Schema.Attribute.String & Schema.Attribute.Required;
    imageUrl: Schema.Attribute.String & Schema.Attribute.Required;
    orientation: Schema.Attribute.Enumeration<['image-left', 'image-right']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'image-left'>;
    primaryLink: Schema.Attribute.Component<'shared.link', false>;
    summary: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsStudyRhythmWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_study_rhythm_widgets';
  info: {
    displayName: 'Study Rhythm Widget';
  };
  attributes: {
    cardBack: Schema.Attribute.String & Schema.Attribute.Required;
    cardFront: Schema.Attribute.String & Schema.Attribute.Required;
    cardLabel: Schema.Attribute.String & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.String & Schema.Attribute.Required;
    primaryLink: Schema.Attribute.Component<'shared.link', false>;
    summary: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'shared.feature-item': SharedFeatureItem;
      'shared.link': SharedLink;
      'shared.modal-display': SharedModalDisplay;
      'shared.seo': SharedSeo;
      'shared.slide-item': SharedSlideItem;
      'translations.common': TranslationsCommon;
      'translations.create-set': TranslationsCreateSet;
      'translations.feedback': TranslationsFeedback;
      'translations.file-picker': TranslationsFilePicker;
      'translations.home': TranslationsHome;
      'translations.landing': TranslationsLanding;
      'translations.learn': TranslationsLearn;
      'translations.login': TranslationsLogin;
      'translations.match': TranslationsMatch;
      'translations.people-grid': TranslationsPeopleGrid;
      'translations.people-hero': TranslationsPeopleHero;
      'translations.pitanyachka': TranslationsPitanyachka;
      'translations.profile': TranslationsProfile;
      'translations.set-edit-form': TranslationsSetEditForm;
      'translations.sets-list': TranslationsSetsList;
      'widgets.callout-widget': WidgetsCalloutWidget;
      'widgets.create-set-widget': WidgetsCreateSetWidget;
      'widgets.feature-grid-widget': WidgetsFeatureGridWidget;
      'widgets.feedback-widget': WidgetsFeedbackWidget;
      'widgets.heading-widget': WidgetsHeadingWidget;
      'widgets.hero-widget': WidgetsHeroWidget;
      'widgets.home-widget': WidgetsHomeWidget;
      'widgets.learn-widget': WidgetsLearnWidget;
      'widgets.login-widget': WidgetsLoginWidget;
      'widgets.match-widget': WidgetsMatchWidget;
      'widgets.news-detail-widget': WidgetsNewsDetailWidget;
      'widgets.news-widget': WidgetsNewsWidget;
      'widgets.people-grid-widget': WidgetsPeopleGridWidget;
      'widgets.people-hero-widget': WidgetsPeopleHeroWidget;
      'widgets.pitanyachka-widget': WidgetsPitanyachkaWidget;
      'widgets.profile-widget': WidgetsProfileWidget;
      'widgets.reviews-widget': WidgetsReviewsWidget;
      'widgets.rich-text-widget': WidgetsRichTextWidget;
      'widgets.set-edit-form-widget': WidgetsSetEditFormWidget;
      'widgets.sets-list-widget': WidgetsSetsListWidget;
      'widgets.slider-widget': WidgetsSliderWidget;
      'widgets.spotlight-widget': WidgetsSpotlightWidget;
      'widgets.study-rhythm-widget': WidgetsStudyRhythmWidget;
    }
  }
}
