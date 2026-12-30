/**
 * @INPUT: Next/Link, hoursTrackerFaqs from @/lib/schemas/faqs/hoursTracker
 * @OUTPUT: HoursTrackerSeoContent component for /calculator/hours-tracker
 * @POS: 工时日志深度指南：跨午夜班次、休息夹紧、HH:MM 与十进制换算、CSV 导出、隐私说明与 6 条可见 FAQ
 * @PROTOCOL: 变更时更新此头部，然后检查 CLAUDE.md
 */
import React from "react";
import Link from "next/link";
import { hoursTrackerFaqs } from "@/lib/schemas/faqs/hoursTracker";

const CONVERSION_ROWS = [
    { clock: "00:15", decimal: "0.25", minutes: "15" },
    { clock: "00:30", decimal: "0.50", minutes: "30" },
    { clock: "00:45", decimal: "0.75", minutes: "45" },
    { clock: "01:00", decimal: "1.00", minutes: "60" },
    { clock: "07:30", decimal: "7.50", minutes: "450" },
    { clock: "07:45", decimal: "7.75", minutes: "465" },
    { clock: "08:15", decimal: "8.25", minutes: "495" },
    { clock: "10:30", decimal: "10.50", minutes: "630" },
];

const FIELD_ROWS = [
    { field: "Date", why: "Sorts the log into days and pay periods so you can export a clean week." },
    { field: "Task label", why: "Tells you and your client what the hours were actually spent on." },
    { field: "Start and end", why: "24-hour clock times; an end earlier than the start means an overnight shift." },
    { field: "Break minutes", why: "Unpaid time deducted from the gross shift; clamped so it can never exceed the shift." },
    { field: "Billable toggle", why: "Separates client-billable hours from internal work without deleting the row." },
    { field: "Hourly rate", why: "Turns billable hours into an invoice amount per row and for the whole log." },
];

export default function HoursTrackerSeoContent() {
    return (
        <section className="mt-14 space-y-12 text-[var(--text-secondary)] font-body leading-relaxed">
            <p className="text-xs md:text-sm text-slate-400">
                Informational tool only, not payroll, legal, or tax advice. Every row you enter is stored in this
                browser&apos;s localStorage and is never uploaded. Always confirm your employer&apos;s rounding,
                break, and overtime rules before submitting a timesheet.
            </p>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What an Hours Tracker Actually Does
                </h2>
                <p>
                    An <strong className="text-white">hours tracker</strong> is a running log of when you worked, how
                    long you were on break, and which of those hours can be billed. That sounds trivial until you try
                    to reconstruct a week from memory on a Friday afternoon: the 22:00 to 02:30 support shift, the
                    30-minute lunch that actually ran 45 minutes, the internal meeting that should not appear on a
                    client invoice. Writing rows down as they happen is the only reliable fix, and a calculator that
                    totals them removes the arithmetic errors that creep in when you add HH:MM values by hand.
                </p>
                <p>
                    This tracker is deliberately built for speed. The log table is on the first screen, the first row
                    is already there, and adding a row takes one click. Every row is written to localStorage as you
                    type, so a refresh, a crashed tab, or a closed laptop does not lose the day. Totals update live in
                    both clock format and decimal hours, because payroll wants one and invoicing wants the other.
                </p>
                <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-slate-950/70">
                    <img
                        src="/images/hours-tracker-formula.svg"
                        alt="Hours tracker formula diagram showing end time minus start time, break minutes deducted, net minutes converted to decimal hours and multiplied by the hourly rate"
                        width={800}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto block"
                    />
                </div>
                <p>
                    The core arithmetic is one line: net minutes equals end time minus start time, minus break
                    minutes. Everything else on the page — decimal hours, billable subtotals, the CSV, the copied
                    summary — is that number rearranged for a different audience.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Overnight Shifts, Break Clamping, and Other Edge Cases
                </h2>
                <p>
                    The classic bug in a homemade hours sheet is a negative duration. If you type 22:00 as the start
                    and 02:30 as the end, plain subtraction gives you minus 19 hours 30 minutes. This tracker treats
                    any end time earlier than the start time as a shift that crosses midnight, adds a full 24 hours
                    before subtracting, and flags the row as overnight so you can see why the total jumped. A start
                    and end that are identical is treated as a zero-length row rather than a 24-hour shift, because
                    that is almost always a typo.
                </p>
                <p>
                    Breaks get the same treatment. A negative break is clamped to zero, a break longer than the shift
                    is clamped to the shift length, and a blank or non-numeric break counts as zero. Without those
                    guards a single fat-fingered 900 in the break column silently erases a whole day of work, and the
                    totals still look plausible.
                </p>
                <p>
                    Malformed times are not silently rounded either. A row whose start or end cannot be read as a
                    24-hour HH:MM value shows an inline error and contributes zero minutes, so the problem is visible
                    in the log instead of quietly shrinking the total.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    HH:MM to Decimal Hours Conversion
                </h2>
                <p>
                    Payroll systems and invoice templates rarely accept 07:30. They want 7.5, because multiplying
                    7.5 by an hourly rate gives a clean currency amount while multiplying 07:30 by a rate does not.
                    The conversion is simply minutes divided by 60, and the tracker shows both formats for the total
                    and for every row.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            Common clock-time to decimal-hour conversions used by payroll and invoicing software.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Clock (HH:MM)</th>
                                <th className="px-4 py-3">Decimal hours</th>
                                <th className="px-4 py-3">Minutes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm font-mono tabular-nums">
                            {CONVERSION_ROWS.map((row) => (
                                <tr key={row.clock} className="hover:bg-white/5">
                                    <td className="px-4 py-3 text-white">{row.clock}</td>
                                    <td className="px-4 py-3 text-[var(--neon-cyan)]">{row.decimal}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.minutes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    A rounding trap worth knowing: some payroll systems round each day to the nearest quarter hour,
                    others round the weekly total, and a few do not round at all. Two systems fed the same log can
                    disagree by several minutes per week. If your employer rounds, apply their rule to the exported
                    CSV rather than to the on-screen total.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    What Each Column Is For
                </h2>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm">
                        <caption className="px-4 py-3 text-left text-xs text-slate-400">
                            The six editable columns in the hours tracker log and why each one exists.
                        </caption>
                        <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-white">
                            <tr>
                                <th className="px-4 py-3">Column</th>
                                <th className="px-4 py-3">Why it matters</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs md:text-sm">
                            {FIELD_ROWS.map((row) => (
                                <tr key={row.field} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-medium text-white">{row.field}</td>
                                    <td className="px-4 py-3 text-slate-300">{row.why}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    The billable toggle is the column most people skip and later regret. Keeping internal work in the
                    log rather than deleting it means your total hours stay honest, while the billable subtotal and
                    the billable amount still reflect only what a client should see. Non-billable rows contribute to
                    the total but never to the money.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Exporting a Timesheet and Keeping the Log Private
                </h2>
                <p>
                    The export button downloads a CSV named hours-tracker-timesheet.csv with one row per log entry —
                    date, task, start, end, break minutes, net hours in clock format, net hours in decimal, the
                    billable flag, the hourly rate, and the row amount — followed by a TOTAL row. Task labels that
                    contain commas or quotation marks are escaped properly, so a label like Client &quot;A&quot;,
                    discovery does not split into two columns when Excel opens the file.
                </p>
                <p>
                    The copy button puts the same information on your clipboard as plain text, which is faster than a
                    file when you only need to paste a summary into an email or a chat message. Both outputs are
                    generated in your browser; nothing is uploaded anywhere.
                </p>
                <p>
                    That privacy model has one consequence worth planning for: localStorage is per browser and per
                    device. Clearing site data, using a private window, or switching laptops empties the log, so
                    export a CSV at the end of each pay period if the hours matter for billing or taxes. For the
                    payroll side of the week, the{" "}
                    <Link href="/calculator/time-card-with-lunch" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Time Card Calculator with Lunch
                    </Link>{" "}
                    turns punches into weekly hours, the{" "}
                    <Link href="/calculator/biweekly-time-card" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Biweekly Time Card Calculator
                    </Link>{" "}
                    splits two-week pay periods under FLSA rules, and the{" "}
                    <Link href="/calculator/overtime-pay" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Overtime Pay &amp; Time and a Half Calculator
                    </Link>{" "}
                    prices anything above forty hours. If you are tracking hours to justify headcount, the{" "}
                    <Link href="/calculator/employee" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        Employee Productivity Calculator
                    </Link>{" "}
                    converts logged hours into revenue per FTE. To see how much of a paid shift is productive versus
                    break and admin drag, run the logged hours through the{" "}
                    <Link href="/calculator/time-efficiency" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        shift time efficiency calculator
                    </Link>
                    . Logging overnight hours? Use our tool to{" "}
                    <Link href="/calculator/shift-differential" className="text-[var(--neon-cyan)] hover:underline font-semibold">
                        calculate night shift differential
                    </Link>{" "}
                    pay and check FLSA overtime impact.
                </p>
            </div>

            <div className="card-neon rounded-2xl p-6 md:p-8 space-y-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                    Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                    {hoursTrackerFaqs.map((faq) => (
                        <details key={faq.question} className="group rounded-xl bg-slate-900/60 border border-white/10 p-4">
                            <summary className="font-display text-base font-bold text-white cursor-pointer list-none">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
