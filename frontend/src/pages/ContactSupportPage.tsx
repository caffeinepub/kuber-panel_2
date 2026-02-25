import React from 'react';
import { Phone, ExternalLink } from 'lucide-react';
import { SiTelegram, SiWhatsapp } from 'react-icons/si';
import PageHeader from '../components/PageHeader';
import { useGetSupportLinks } from '../hooks/useQueries';

export default function ContactSupportPage() {
  const { data: supportLinks, isLoading } = useGetSupportLinks();
  const telegramLink = supportLinks?.[0] || 'https://t.me/kuberpanelgroup';
  const whatsappLink = supportLinks?.[1] || '';

  return (
    <div className="page-bg min-h-screen">
      <PageHeader title="Contact Support" backTo="/dashboard" />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="kuber-card p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto mb-4">
            <Phone size={32} className="text-teal-400" />
          </div>
          <h2 className="font-cinzel text-2xl font-bold text-foreground">Support Center</h2>
          <p className="text-muted-foreground text-sm mt-2">
            Our support team is available to help you. Reach out via your preferred channel.
          </p>
        </div>

        {/* Support Links */}
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-20 rounded-2xl shimmer" />
            <div className="h-20 rounded-2xl shimmer" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Telegram */}
            <a
              href={telegramLink}
              target="_blank"
              rel="noopener noreferrer"
              className="kuber-card p-5 flex items-center gap-4 hover:border-blue-400/40 transition-all group"
            >
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                <SiTelegram size={28} className="text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground">Telegram Support</h3>
                <p className="text-muted-foreground text-sm mt-0.5">Join our Telegram group for instant support</p>
                <p className="text-blue-400 text-xs mt-1 truncate">{telegramLink}</p>
              </div>
              <ExternalLink size={18} className="text-muted-foreground group-hover:text-blue-400 transition-colors shrink-0" />
            </a>

            {/* WhatsApp */}
            {whatsappLink ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="kuber-card p-5 flex items-center gap-4 hover:border-green-400/40 transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0">
                  <SiWhatsapp size={28} className="text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground">WhatsApp Support</h3>
                  <p className="text-muted-foreground text-sm mt-0.5">Chat with us on WhatsApp</p>
                  <p className="text-green-400 text-xs mt-1 truncate">{whatsappLink}</p>
                </div>
                <ExternalLink size={18} className="text-muted-foreground group-hover:text-green-400 transition-colors shrink-0" />
              </a>
            ) : (
              <div className="kuber-card p-5 flex items-center gap-4 opacity-50">
                <div className="w-14 h-14 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0">
                  <SiWhatsapp size={28} className="text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">WhatsApp Support</h3>
                  <p className="text-muted-foreground text-sm mt-0.5">WhatsApp link not configured yet</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Help Text */}
        <div className="kuber-card p-5">
          <h3 className="font-cinzel text-sm font-bold text-gold mb-3">How to get help?</h3>
          <ul className="space-y-2 text-muted-foreground text-sm">
            <li className="flex items-start gap-2">
              <span className="text-gold mt-0.5">•</span>
              Join our Telegram group for quick responses
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gold mt-0.5">•</span>
              For activation codes, contact admin directly
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gold mt-0.5">•</span>
              For withdrawal issues, provide your user ID
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
