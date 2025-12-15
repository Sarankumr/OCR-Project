export const Images = {
    onboarding: require('../assets/images/onboading-banner.png'),
    camera: require('../assets/images/camera.png'),
    chat: require('../assets/images/chat.png'),
    pageHeader: require('../assets/images/headerbg.png'),
    bubble: require('../assets/images/speech-bubble.png'),
    backArrow: require('../assets/images/left-arrow.png'),
    preview: require('../assets/images/previous.png'),
    radioButtonChecked: require('../assets/images/radio.png'),
    radioButtonOff: require('../assets/images/radio-button.png'),
    gallery: require('../assets/images/gallery.png'),
    close: require('../assets/images/close.png'),
    samsungCamera: require('../assets/images/s-cam.png'),
    edit: require('../assets/images/edit.png'),
    search: require('../assets/images/search.png'),
    send: require('../assets/images/send.png'), 
    bot: require('../assets/images/bot.png'),
    add: require('../assets/images/add.png'),
    decline: require('../assets/images/decline.png'),
    // Add more images here
} as const;

export type ImageKeys = keyof typeof Images;
export type ImagesProps = typeof Images;
