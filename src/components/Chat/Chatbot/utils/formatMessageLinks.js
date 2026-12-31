const ALLOWED_DOMAINS = ['tollbrothers.com', 'tollbrothersmortgage.com']

/**
 * Formats a message to convert phone numbers and URLs into markdown links
 * @param {string} message - The message text to format
 * @returns {string} - The formatted message with markdown links
 */
export const formatMessageLinks = (message) => {
  if (!message) return message

  let formattedMessage = message

  // Phone number regex - matches various formats:
  // (123) 456-7890, 123-456-7890, 123.456.7890, 1234567890
  // Also handles +1 country codes
  const phoneRegex = /(\+?1?[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g

  // URL regex - matches URLs with or without http(s)://
  // Matches: https://example.com, http://example.com, www.example.com, example.com/path
  // Only match URLs that aren't already part of markdown links or tel: links
  // Excludes trailing punctuation like periods, commas, etc.
  const urlRegex =
    /(?<!\[)(?<!\()(?<!tel:)(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s).,;:!?"']*)?(?!\))/g

  // Replace phone numbers with tel: markdown links
  formattedMessage = formattedMessage.replace(phoneRegex, (match) => {
    // Trim any leading/trailing whitespace from the match
    const trimmedMatch = match.trim()
    const leadingSpace = match.match(/^\s*/)[0]
    const trailingSpace = match.match(/\s*$/)[0]

    // Clean the phone number for the href (remove spaces, dots, dashes, parentheses, plus)
    const cleanNumber = trimmedMatch.replace(/[-.\s()+]/g, '')

    // Only create link if we have a valid phone number
    if (cleanNumber.length >= 10) {
      return `${leadingSpace}[${trimmedMatch}](tel:${cleanNumber})${trailingSpace}`
    }
    return match
  })

  // Replace URLs with markdown links, but only for tollbrothers.com domains
  // This supports all subdomains: www.tollbrothers.com, home.tollbrothers.com, qa.tollbrothers.com, etc.
  formattedMessage = formattedMessage.replace(urlRegex, (match) => {
    // Add https:// if no protocol is present; convert http:// to https://
    const url = /^https?:\/\//i.test(match) ? match.replace(/^http:\/\//i, 'https://') : `https://${match}`
    let host
    try {
      host = new URL(url).hostname.toLowerCase()
    } catch {
      return match
    }
    // Only link allowed domains (including subdomains)
    const allowed = ALLOWED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))
    return allowed ? `[${match}](${url})` : match
  })

  return formattedMessage
}
