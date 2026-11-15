function FooterCopyright() {
  const currentYear = new Date().getFullYear()

  return (
    <div className="copyright">
      © {currentYear} Enshrine. All rights reserved.
    </div>
  )
}

export default FooterCopyright
