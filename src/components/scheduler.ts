import {
  SERVICES_BY_ID,
  SPECIALISTS_BY_ID,
  STUDIO_INFO,
  type BookingService,
  type FrameItem,
  type LensOption,
  type Specialist,
} from '../data/catalog';

interface DayCandidate {
  dateKey: string;
  date: Date;
  weekdayShort: string;
  weekdayLong: string;
  dayNumber: string;
  monthShort: string;
  isClosed: boolean;
  openMinutes: number;
  closeMinutes: number;
}

export interface SchedulerController {
  preselectFrame: (frame: FrameItem, lens?: LensOption) => void;
}

const WEEKDAY_SHORT = new Intl.DateTimeFormat('es-MX', { weekday: 'short' });
const WEEKDAY_LONG = new Intl.DateTimeFormat('es-MX', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const MONTH_SHORT = new Intl.DateTimeFormat('es-MX', { month: 'short' });

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function buildNextSevenDays(): DayCandidate[] {
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const days: DayCandidate[] = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dow = d.getDay(); // 0 = Sunday, 1 = Monday, 2-6 = Tue-Sat
    const isMonday = dow === 1;
    const isSunday = dow === 0;

    days.push({
      dateKey: toDateKey(d),
      date: d,
      weekdayShort: WEEKDAY_SHORT.format(d).replace('.', ''),
      weekdayLong: WEEKDAY_LONG.format(d),
      dayNumber: String(d.getDate()),
      monthShort: MONTH_SHORT.format(d).replace('.', ''),
      isClosed: isMonday,
      openMinutes: isSunday ? 11 * 60 + 30 : 11 * 60,
      closeMinutes: isSunday ? 16 * 60 : 20 * 60,
    });
  }
  return days;
}

function computeValidSlots(day: DayCandidate, durationMinutes: number): number[] {
  if (day.isClosed) return [];
  const slots: number[] = [];
  for (let mins = day.openMinutes; mins + durationMinutes <= day.closeMinutes; mins += 30) {
    slots.push(mins);
  }
  return slots;
}

function formatIcsLocalStamp(date: Date, totalMinutes: number): string {
  const y = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const da = String(date.getDate()).padStart(2, '0');
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${y}${mo}${da}T${hh}${mm}00`;
}

function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function generateBookingCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SOL-${num}`;
}

export function initScheduler(): SchedulerController {
  const form = document.getElementById('booking-form') as HTMLFormElement | null;
  const confirmationEl = document.getElementById('booking-confirmation');
  const dayStripEl = document.getElementById('booking-day-strip');
  const slotsGridEl = document.getElementById('booking-slots-grid');
  const slotHelperEl = document.getElementById('booking-slot-helper');
  const summaryLiveEl = document.getElementById('booking-summary-live');

  const frameBannerEl = document.getElementById('selected-frame-banner');
  const frameBannerTextEl = document.getElementById('selected-frame-text');
  const frameClearBtn = document.getElementById('selected-frame-clear');

  const serviceButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-booking-service]')
  );
  const specialistButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-booking-specialist]')
  );

  // Inputs & errors
  const nameInput = document.getElementById('client-name') as HTMLInputElement | null;
  const phoneInput = document.getElementById('client-phone') as HTMLInputElement | null;
  const emailInput = document.getElementById('client-email') as HTMLInputElement | null;
  const notesInput = document.getElementById('client-notes') as HTMLTextAreaElement | null;

  const nameErr = document.getElementById('client-name-error');
  const phoneErr = document.getElementById('client-phone-error');
  const emailErr = document.getElementById('client-email-error');

  // Confirmation nodes
  const confCodeEl = document.getElementById('conf-code');
  const confServiceEl = document.getElementById('conf-service');
  const confSpecialistEl = document.getElementById('conf-specialist');
  const confDateEl = document.getElementById('conf-date');
  const confFrameRowEl = document.getElementById('conf-frame-row');
  const confFrameEl = document.getElementById('conf-frame');
  const confClientEl = document.getElementById('conf-client');
  const downloadIcsBtn = document.getElementById('conf-download-ics');
  const whatsappLink = document.getElementById('conf-whatsapp-link') as HTMLAnchorElement | null;
  const resetBookingBtn = document.getElementById('conf-reset-btn');

  if (!form || !dayStripEl || !slotsGridEl) {
    return { preselectFrame: () => {} };
  }

  const days = buildNextSevenDays();
  const firstOpenDay = days.find((d) => !d.isClosed) ?? days[0];

  let selectedService: BookingService = SERVICES_BY_ID['examen-integral'];
  let selectedSpecialist: Specialist = SPECIALISTS_BY_ID['disponible'];
  let selectedDay: DayCandidate = firstOpenDay;
  let selectedSlotMinutes: number = computeValidSlots(firstOpenDay, selectedService.durationMinutes)[0] ?? 11 * 60;
  let reservedFrameLabel: string | null = null;
  let lastConfirmed: {
    code: string;
    service: BookingService;
    specialist: Specialist;
    day: DayCandidate;
    slotMinutes: number;
    clientName: string;
    frameLabel: string | null;
  } | null = null;

  // Build 7 stable day buttons ONCE (never rebuilt on interaction)
  const dayButtons: HTMLButtonElement[] = days.map((day) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'day-btn';
    btn.setAttribute('role', 'radio');
    btn.dataset.dateKey = day.dateKey;
    btn.disabled = day.isClosed;

    const wd = document.createElement('span');
    wd.className = 'day-weekday';
    wd.textContent = day.weekdayShort;

    const num = document.createElement('span');
    num.className = 'day-number';
    num.textContent = day.dayNumber;

    const st = document.createElement('span');
    st.className = 'day-status';
    st.textContent = day.isClosed ? 'Cerrado' : day.monthShort;

    btn.append(wd, num, st);

    btn.addEventListener('click', () => {
      if (day.isClosed) return;
      selectedDay = day;
      syncDaySelection();
      syncSlotsForSelection();
      updateLiveSummary();
    });

    dayStripEl.appendChild(btn);
    return btn;
  });

  // Pre-create reusable slot buttons covering max possible 30-min slots (11:00 to 19:30 = 18 slots)
  const MAX_SLOTS = 18;
  const slotButtonPool: HTMLButtonElement[] = [];
  for (let i = 0; i < MAX_SLOTS; i += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.hidden = true;
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.minutes);
      if (!Number.isNaN(mins)) {
        selectedSlotMinutes = mins;
        syncSlotCheckedState();
        updateLiveSummary();
      }
    });
    slotsGridEl.appendChild(btn);
    slotButtonPool.push(btn);
  }

  const syncDaySelection = () => {
    dayButtons.forEach((btn) => {
      const isSelected = btn.dataset.dateKey === selectedDay.dateKey;
      btn.setAttribute('aria-checked', String(isSelected));
    });
  };

  const syncSlotCheckedState = () => {
    slotButtonPool.forEach((btn) => {
      if (btn.hidden) return;
      const mins = Number(btn.dataset.minutes);
      btn.setAttribute('aria-checked', String(mins === selectedSlotMinutes));
    });
  };

  const syncSlotsForSelection = () => {
    const validSlots = computeValidSlots(selectedDay, selectedService.durationMinutes);
    if (validSlots.length > 0 && !validSlots.includes(selectedSlotMinutes)) {
      selectedSlotMinutes = validSlots[validSlots.length - 1] < selectedSlotMinutes
        ? validSlots[validSlots.length - 1]
        : validSlots[0];
    }

    slotButtonPool.forEach((btn, idx) => {
      const mins = validSlots[idx];
      if (mins === undefined) {
        btn.hidden = true;
        btn.setAttribute('aria-checked', 'false');
        delete btn.dataset.minutes;
      } else {
        btn.hidden = false;
        btn.dataset.minutes = String(mins);
        btn.textContent = formatMinutes(mins);
        btn.setAttribute('aria-checked', String(mins === selectedSlotMinutes));
      }
    });

    if (slotHelperEl && validSlots.length > 0) {
      const lastStart = formatMinutes(validSlots[validSlots.length - 1]);
      const closeTime = formatMinutes(selectedDay.closeMinutes);
      slotHelperEl.textContent = `Cierre a las ${closeTime} h · Último horario disponible para ${selectedService.durationMinutes} min: ${lastStart} h.`;
    }
  };

  const updateLiveSummary = () => {
    if (!summaryLiveEl) return;
    const endTime = formatMinutes(selectedSlotMinutes + selectedService.durationMinutes);
    summaryLiveEl.textContent = `${selectedService.name} · ${selectedDay.weekdayLong}, ${formatMinutes(selectedSlotMinutes)} a ${endTime} h con ${selectedSpecialist.shortName}.`;
  };

  const syncServiceSelection = () => {
    serviceButtons.forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.bookingService === selectedService.id));
    });
  };

  const syncSpecialistSelection = () => {
    specialistButtons.forEach((btn) => {
      btn.setAttribute(
        'aria-checked',
        String(btn.dataset.bookingSpecialist === selectedSpecialist.id)
      );
    });
  };

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bookingService;
      if (id && SERVICES_BY_ID[id]) {
        selectedService = SERVICES_BY_ID[id];
        syncServiceSelection();
        syncSlotsForSelection();
        updateLiveSummary();
      }
    });
  });

  specialistButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bookingSpecialist;
      if (id && SPECIALISTS_BY_ID[id]) {
        selectedSpecialist = SPECIALISTS_BY_ID[id];
        syncSpecialistSelection();
        updateLiveSummary();
      }
    });
  });

  frameClearBtn?.addEventListener('click', () => {
    reservedFrameLabel = null;
    if (frameBannerEl) frameBannerEl.hidden = true;
  });

  const setFieldError = (
    input: HTMLInputElement | null,
    errorEl: HTMLElement | null,
    message: string
  ) => {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  };

  [nameInput, phoneInput, emailInput].forEach((input) => {
    input?.addEventListener('input', () => {
      if (input === nameInput) setFieldError(nameInput, nameErr, '');
      if (input === phoneInput) setFieldError(phoneInput, phoneErr, '');
      if (input === emailInput) setFieldError(emailInput, emailErr, '');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const nameVal = (nameInput?.value ?? '').trim();
    const phoneVal = (phoneInput?.value ?? '').trim();
    const emailVal = (emailInput?.value ?? '').trim();

    let firstInvalid: HTMLInputElement | null = null;

    if (nameVal.length < 2) {
      setFieldError(nameInput, nameErr, 'Escribe tu nombre completo para registrar la cita.');
      firstInvalid ??= nameInput;
    } else {
      setFieldError(nameInput, nameErr, '');
    }

    const digitsOnly = phoneVal.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setFieldError(phoneInput, phoneErr, 'Ingresa un teléfono de 10 dígitos para confirmarte.');
      firstInvalid ??= phoneInput;
    } else {
      setFieldError(phoneInput, phoneErr, '');
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    if (!emailOk) {
      setFieldError(emailInput, emailErr, 'Escribe un correo electrónico válido (ej. nombre@correo.mx).');
      firstInvalid ??= emailInput;
    } else {
      setFieldError(emailInput, emailErr, '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const code = generateBookingCode();
    lastConfirmed = {
      code,
      service: selectedService,
      specialist: selectedSpecialist,
      day: selectedDay,
      slotMinutes: selectedSlotMinutes,
      clientName: nameVal,
      frameLabel: reservedFrameLabel,
    };

    const startLabel = formatMinutes(selectedSlotMinutes);
    const endLabel = formatMinutes(selectedSlotMinutes + selectedService.durationMinutes);

    if (confCodeEl) confCodeEl.textContent = `Folio ${code}`;
    if (confServiceEl) {
      confServiceEl.textContent = `${selectedService.name} (${selectedService.durationMinutes} min)`;
    }
    if (confSpecialistEl) confSpecialistEl.textContent = selectedSpecialist.name;
    if (confDateEl) {
      confDateEl.textContent = `${selectedDay.weekdayLong} · ${startLabel} a ${endLabel} h`;
    }
    if (confClientEl) confClientEl.textContent = `${nameVal} · ${phoneVal}`;

    if (confFrameRowEl && confFrameEl) {
      if (reservedFrameLabel) {
        confFrameRowEl.hidden = false;
        confFrameEl.textContent = reservedFrameLabel;
      } else {
        confFrameRowEl.hidden = true;
      }
    }

    if (whatsappLink) {
      const notesVal = (notesInput?.value ?? '').trim();
      const lines = [
        `Hola Óptica Solano, confirmé mi cita (${code}):`,
        `• Servicio: ${selectedService.name}`,
        `• Fecha: ${selectedDay.weekdayLong}, ${startLabel} h`,
        `• Especialista: ${selectedSpecialist.shortName}`,
        reservedFrameLabel ? `• Modelo apartado: ${reservedFrameLabel}` : '',
        notesVal ? `• Nota: ${notesVal}` : '',
        `• Nombre: ${nameVal}`,
      ].filter(Boolean);
      whatsappLink.href = `https://wa.me/${STUDIO_INFO.phoneWhatsApp}?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    form.hidden = true;
    if (confirmationEl) {
      confirmationEl.hidden = false;
      confirmationEl.focus();
    }
  });

  downloadIcsBtn?.addEventListener('click', () => {
    if (!lastConfirmed) return;
    const { code, service, specialist, day, slotMinutes, frameLabel } = lastConfirmed;
    const dtStart = formatIcsLocalStamp(day.date, slotMinutes);
    const dtEnd = formatIcsLocalStamp(day.date, slotMinutes + service.durationMinutes);
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const descParts = [
      `Folio: ${code}`,
      `Especialista: ${specialist.name}`,
      frameLabel ? `Modelo apartado para prueba: ${frameLabel}` : '',
      `Teléfono de gabinete: ${STUDIO_INFO.phoneDisplay}`,
    ].filter(Boolean);

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Optica Solano//Roma Norte CDMX//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${code.toLowerCase()}@opticasolano.mx`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${escapeIcsText(`Óptica Solano — ${service.name}`)}`,
      `LOCATION:${escapeIcsText(STUDIO_INFO.addressLine)}`,
      `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cita-optica-solano-${code.toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  resetBookingBtn?.addEventListener('click', () => {
    if (confirmationEl) confirmationEl.hidden = true;
    form.hidden = false;
    nameInput?.focus();
  });

  // Initial sync
  syncServiceSelection();
  syncSpecialistSelection();
  syncDaySelection();
  syncSlotsForSelection();
  updateLiveSummary();

  return {
    preselectFrame(frame: FrameItem, lens?: LensOption) {
      reservedFrameLabel = lens ? `${frame.name} (${lens.name})` : frame.name;
      if (frameBannerEl && frameBannerTextEl) {
        frameBannerTextEl.textContent = `Modelo apartado para prueba: ${reservedFrameLabel}`;
        frameBannerEl.hidden = false;
      }
      if (confirmationEl && !confirmationEl.hidden) {
        confirmationEl.hidden = true;
        form.hidden = false;
      }
      if (selectedService.id === 'ajuste-taller') {
        selectedService = SERVICES_BY_ID['asesoria-visagismo'];
        syncServiceSelection();
        syncSlotsForSelection();
      }
      updateLiveSummary();
    },
  };
}
