import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { company } from './company'

export const socials = [
  { icon: FaFacebookF, label: 'Facebook', href: company.socials.facebook },
  { icon: FaInstagram, label: 'Instagram', href: company.socials.instagram },
  { icon: FaLinkedinIn, label: 'LinkedIn', href: company.socials.linkedin },
  { icon: FaXTwitter, label: 'X (Twitter)', href: company.socials.x },
  { icon: FaYoutube, label: 'YouTube', href: company.socials.youtube },
]
