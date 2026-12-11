import { useEffect } from 'react'
import { Link } from 'react-router-dom'

const email = 'omegapitechnologies@gmail.com'
const contact = <a href={`mailto:${email}`}>{email}</a>

const pages = {
  privacy: {
    title: 'Privacy Policy',
    description: 'Learn about privacy and data handling on JSONFormatterHere.',
    content: <>
      <p>JSONFormatterHere is operated by Omega Pi Technologies in Nigeria. For privacy questions, contact {contact}.</p>
      <h2>Information you provide</h2>
      <p>The tools are designed to process the content you enter or files you select in your browser, rather than send them to our server for tool processing. However, your browser, extensions, device, and third-party scripts can affect your privacy. Avoid entering confidential information unless you are comfortable with your environment and applicable policies.</p>
      <p>If you email us, we receive the information you include, such as your email address and message. Please do not send sensitive content unless necessary.</p>
      <h2>Hosting and technical information</h2>
      <p>Loading the site requires requests to its hosting and infrastructure providers. Those providers may receive technical information such as your IP address, request details, and browser information and may retain logs under their own practices.</p>
      <h2>Google tag and cookies</h2>
      <p>The site uses a Google tag container and Google Analytics to help understand site usage. Google receives network information when your browser requests the tag. Google Analytics may collect information about your visits and device and may use cookies or similar technologies, depending on its configuration. Your browser settings can help you manage cookies. For questions about these technologies or your information, contact {contact}.</p>
      <h2>Contact and your information</h2>
      <p>You can contact us at {contact} with questions or requests about personal information. We will consider requests in accordance with applicable law. Do not include sensitive information in your initial message.</p>
      <h2>Changes</h2>
      <p>We may update this policy as the site and its data practices change.</p>
    </>,
  },
  terms: {
    title: 'Terms and Conditions',
    description: 'Terms for using JSONFormatterHere.',
    content: <>
      <p>These terms describe use of JSONFormatterHere, operated by Omega Pi Technologies in Nigeria. Questions can be sent to {contact}.</p>
      <h2>Using the site</h2>
      <p>Use the site lawfully and do not attempt to disrupt, misuse, or gain unauthorized access to the service. You are responsible for the content you choose to enter and for checking that you are authorized to use it.</p>
      <h2>Tool results</h2>
      <p>Tools and articles are provided for general informational and utility purposes. Check results before relying on them, and keep backups of important data. Calculator results, including BMI, are not medical advice or a diagnosis.</p>
      <h2>Availability and limitations</h2>
      <p>We may change or discontinue features. The service is provided on an as-available basis; errors, interruptions, and compatibility issues may occur. Nothing in these terms is intended to exclude rights or protections that cannot be excluded under applicable law.</p>
      <h2>Privacy</h2>
      <p>See our <Link to="/privacy-policy">Privacy Policy</Link> for information about using the site and contacting us.</p>
    </>,
  },
  about: {
    title: 'About JSONFormatterHere',
    description: 'About JSONFormatterHere and Omega Pi Technologies.',
    content: <>
      <p>JSONFormatterHere is a collection of browser-based tools and practical guides for working with JSON, data formats, text, and common developer tasks.</p>
      <p>The site is operated by Omega Pi Technologies in Nigeria. Its tools are designed to process input locally in your browser. Loading the site still involves network requests; see the <Link to="/privacy-policy">Privacy Policy</Link> for more information.</p>
      <p>Have a question or suggestion? Visit our <Link to="/contact">Contact</Link> page.</p>
    </>,
  },
  contact: {
    title: 'Contact',
    description: 'Contact Omega Pi Technologies about JSONFormatterHere.',
    content: <>
      <p>For questions, feedback, or privacy requests about JSONFormatterHere, email Omega Pi Technologies at {contact}.</p>
      <p>Please avoid including passwords, API keys, personal data, or other sensitive information in your message. If you are reporting a tool issue, a sanitized example and a description of what happened can help.</p>
    </>,
  },
}

export default function InformationPage({ page }) {
  const { title, description, content } = pages[page]
  useEffect(() => {
    const previousTitle = document.title
    const meta = document.querySelector('meta[name="description"]')
    const previousDescription = meta?.getAttribute('content')
    const descriptionMeta = meta || document.createElement('meta')
    if (!meta) { descriptionMeta.name = 'description'; document.head.appendChild(descriptionMeta) }
    document.title = `${title} — JSONFormatterHere`
    descriptionMeta.content = description
    return () => { document.title = previousTitle; if (meta) descriptionMeta.setAttribute('content', previousDescription || ''); else descriptionMeta.remove() }
  }, [title, description])
  return <article className="blog-article"><h1>{title}</h1><div className="blog-article-body">{content}</div></article>
}
