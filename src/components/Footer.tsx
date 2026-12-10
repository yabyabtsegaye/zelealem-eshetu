export function Footer() {
  return (
    <footer className="bg-[#141914] text-[#D7DDD1] border-t border-[#273026]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#273026]">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/assets/aistudio/IMG_2055_b3892634.png"
                alt="Zelealem Eshetu Coffee Exporter emblem"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover bg-white border border-[#323D31]"
              />
              <span className="font-display text-lg font-semibold text-white">
                Zelealem Eshetu Coffee Exporter
              </span>
            </div>
            <p className="text-sm text-[#9AA698] leading-relaxed max-w-sm">
              Direct Ethiopian specialty and commercial green coffee sourcing, dry milling, and
              containerized export from Addis Ababa to roasters worldwide.
            </p>
          </div>

          <div className="md:col-span-4 text-sm space-y-2">
            <p className="font-medium text-white mb-2">Export Head Office &amp; Cupping Lab</p>
            <p className="text-[#9AA698]">Bole Sub-City, Addis Ababa, Ethiopia</p>
            <p className="text-[#9AA698]">Dry Mill &amp; Hermetic Storage: Akaki Kality</p>
            <p className="font-mono text-xs text-[#A3E635] pt-1">
              export@zelealemeshetucoffee.com
            </p>
          </div>

          <div className="md:col-span-3 text-sm space-y-2">
            <p className="font-medium text-white mb-2">Navigation</p>
            <ul className="space-y-1.5 text-[#9AA698]">
              <li>
                <a href="#origins" className="hover:text-white transition-colors">
                  Origin Atlas
                </a>
              </li>
              <li>
                <a href="#lots" className="hover:text-white transition-colors">
                  Harvest Lots
                </a>
              </li>
              <li>
                <a href="#quality" className="hover:text-white transition-colors">
                  Quality Lab
                </a>
              </li>
              <li>
                <a href="#logistics" className="hover:text-white transition-colors">
                  Container Planner
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E9B8B]">
          <p>
            © {new Date().getFullYear()} Zelealem Eshetu Coffee Exporter. All rights reserved.
          </p>
          <p>ECX Member · Ethiopian Coffee &amp; Tea Authority Licensed Exporter</p>
        </div>
      </div>
    </footer>
  );
}
