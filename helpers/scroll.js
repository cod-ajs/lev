export const toggleScroll = (bol = null, element = null) => {
    if ((bol !== true && bol !== false) || !element) {
        console.error("helper toggleScroll paramaters error")
        return null
    }

    element.style.overflow = bol ? "auto" : "hidden"
    return bol
}