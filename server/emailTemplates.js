function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
function safeHttpsUrl(raw) {
    if (!raw)
        return null;
    try {
        const parsed = new URL(raw);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.toString();
        }
        return null;
    }
    catch {
        return null;
    }
}
function formatDate(iso, lang) {
    if (!iso)
        return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime()))
        return iso;
    return d.toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}
function wrapLayout(params) {
    const dir = params.lang === 'ar' ? 'rtl' : 'ltr';
    const align = params.lang === 'ar' ? 'right' : 'left';
    const brand = params.lang === 'ar' ? 'أكاديمية Arabic Best Class' : 'Arabic Best Class Academy';
    const tagline = params.lang === 'ar' ? 'تعلّم، تحدّث، أنجز!' : 'Learn, Speak, Achieve!';
    const footerNote = params.lang === 'ar'
        ? 'هذه رسالة تلقائية من أكاديمية Arabic Best Class لتعليم اللغة العربية. لأي استفسار راسلنا على:'
        : 'This is an automated message from Arabic Best Class Academy. For help, contact:';
    const ctaHtml = params.ctaLabel && params.ctaUrl
        ? `<div style="margin: 28px 0 8px;">
           <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background:#0F6A5B;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 26px;border-radius:12px;">
             ${escapeHtml(params.ctaLabel)}
           </a>
         </div>`
        : '';
    return `<!doctype html>
<html lang="${params.lang}" dir="${dir}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(params.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background:#FFFCF5;font-family:system-ui,-apple-system,'Segoe UI',Tahoma,Arial,sans-serif;color:#1F2937;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FFFCF5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border:1px solid #EDE5D4;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background:#14243A;padding:24px 28px;border-bottom:4px solid #E5A024;text-align:${align};">
                <div style="display:inline-block;background:#FFFFFF;color:#14243A;font-weight:800;font-size:13px;width:42px;height:42px;line-height:42px;text-align:center;border-radius:12px;vertical-align:middle;letter-spacing:0.5px;">ABC</div>
                <span style="display:inline-block;vertical-align:middle;margin-${params.lang === 'ar' ? 'right' : 'left'}:12px;color:#FFFFFF;">
                  <strong style="display:block;font-size:18px;line-height:1.2;">${brand}</strong>
                  <span style="display:block;font-size:12px;color:#DCE4F0;">${tagline}</span>
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 28px;text-align:${align};">
                <div style="display:inline-block;font-size:12px;font-weight:700;color:#0F6A5B;background:#E8F5F1;padding:4px 12px;border-radius:999px;margin-bottom:14px;">
                  ${escapeHtml(params.eyebrow)}
                </div>
                <h1 style="margin:0 0 14px;font-size:22px;line-height:1.35;color:#14243A;">
                  ${escapeHtml(params.heading)}
                </h1>
                <div style="font-size:15px;line-height:1.75;color:#374151;">
                  ${params.bodyHtml}
                </div>
                ${ctaHtml}
              </td>
            </tr>
            <tr>
              <td style="background:#FBF7EE;padding:18px 28px;border-top:1px solid #EDE5D4;text-align:${align};font-size:12px;line-height:1.6;color:#6B7280;">
                ${footerNote}<br />
                <a href="mailto:abumahdi.harazi@gmail.com" style="color:#0F6A5B;font-weight:600;text-decoration:none;">abumahdi.harazi@gmail.com</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
export function renderEmailTemplate(payload) {
    const isAr = payload.lang === 'ar';
    const name = escapeHtml(payload.recipientName?.trim() || (isAr ? 'عزيزنا المتعلم' : 'Learner'));
    const rawAppUrl = safeHttpsUrl(payload.appUrl);
    const rawRoomUrl = safeHttpsUrl(payload.roomUrl);
    switch (payload.template) {
        case 'welcome': {
            const subject = isAr ? 'أهلاً بك في أكاديمية Arabic Best Class! 🌟' : 'Welcome to Arabic Best Class Academy!';
            const heading = isAr ? `مرحباً ${name}، رحلتك مع العربية بدأت!` : `Welcome ${name}, your Arabic journey begins!`;
            const bodyHtml = isAr
                ? `<p style="margin:0 0 12px;">يسعدنا انضمامك إلى <strong>أكاديمية Arabic Best Class — تعلّم، تحدّث، أنجز!</strong>.</p>
           <p style="margin:0;">يمكنك الآن تحديد مستواك، استكشاف الدروس التفاعلية، وحجز حصتك المباشرة الأولى بكل سهولة.</p>`
                : `<p style="margin:0 0 12px;">We are delighted to welcome you to <strong>Arabic Best Class Academy — Learn, Speak, Achieve!</strong>.</p>
           <p style="margin:0;">You can now take your placement check, explore interactive lessons, and book your first live session.</p>`;
            const text = isAr
                ? `مرحباً ${payload.recipientName || ''}، أهلاً بك في أكاديمية Arabic Best Class! رحلتك مع العربية بدأت.`
                : `Welcome ${payload.recipientName || ''} to Arabic Best Class Academy!`;
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: isAr ? 'حساب جديد' : 'Welcome',
                    heading,
                    bodyHtml,
                    ctaLabel: isAr ? 'ابدأ رحلتك الآن' : 'Start Learning',
                    ctaUrl: rawAppUrl,
                }),
            };
        }
        case 'booking_confirmed': {
            const lesson = escapeHtml(payload.lessonTitle || (isAr ? 'حصة عربية مباشرة' : 'Live Arabic Session'));
            const teacher = escapeHtml(payload.teacherName || (isAr ? 'معلم الأكاديمية' : 'Arabic Best Class Educator'));
            const when = escapeHtml(formatDate(payload.startAtIso, payload.lang));
            const subject = isAr
                ? `تأكيد حجز الحصة المباشرة: ${payload.lessonTitle || 'Arabic Best Class'}`
                : `Live Class Confirmed: ${payload.lessonTitle || 'Arabic Best Class Session'}`;
            const heading = isAr ? 'تم تأكيد حجز حصتك المباشرة 🎉' : 'Your live session is confirmed';
            const bodyHtml = isAr
                ? `<p style="margin:0 0 14px;">مرحباً ${name}، تم تأكيد موعد حصتك بنجاح:</p>
           <div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:14px 16px;">
             <div><strong>الدرس:</strong> ${lesson}</div>
             <div><strong>المعلم:</strong> ${teacher}</div>
             ${when ? `<div><strong>الموعد:</strong> ${when}</div>` : ''}
           </div>
           <p style="margin:14px 0 0;font-size:13px;color:#6B7280;">اضغط على الزر أدناه للدخول إلى قاعة الحصة المباشرة داخل المنصة في موعد الدرس.</p>`
                : `<p style="margin:0 0 14px;">Hi ${name}, your upcoming session is confirmed:</p>
           <div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:14px 16px;">
             <div><strong>Lesson:</strong> ${lesson}</div>
             <div><strong>Educator:</strong> ${teacher}</div>
             ${when ? `<div><strong>When:</strong> ${when}</div>` : ''}
           </div>
           <p style="margin:14px 0 0;font-size:13px;color:#6B7280;">Use the button below to join your live classroom directly inside the platform when class begins.</p>`;
            const text = isAr
                ? `تم تأكيد حصتك: ${payload.lessonTitle || ''} مع ${payload.teacherName || ''} ${when}. رابط القاعة: ${rawRoomUrl || rawAppUrl || ''}`
                : `Your session is confirmed: ${payload.lessonTitle || ''} with ${payload.teacherName || ''} ${when}. Room: ${rawRoomUrl || rawAppUrl || ''}`;
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: isAr ? 'تأكيد حجز' : 'Booking Confirmed',
                    heading,
                    bodyHtml,
                    ctaLabel: rawRoomUrl
                        ? isAr
                            ? 'الدخول إلى قاعة الحصة'
                            : 'Join Live Classroom'
                        : isAr
                            ? 'فتح بوابة الطالب'
                            : 'Open Portal',
                    ctaUrl: rawRoomUrl || rawAppUrl,
                }),
            };
        }
        case 'assignment_graded': {
            const title = escapeHtml(payload.assignmentTitle || (isAr ? 'الواجب الدراسي' : 'Assignment'));
            const gradeText = typeof payload.grade === 'number' ? `${Math.round(payload.grade)} / 100` : '';
            const subject = isAr ? 'تم تقييم واجبك في Arabic Best Class ✅' : 'Your assignment has been graded';
            const heading = isAr ? 'أحسنت! وصلت نتيجة واجبك' : 'Your feedback is ready';
            const bodyHtml = isAr
                ? `<p style="margin:0 0 12px;">مرحباً ${name}، راجع المعلم واجبك <strong>${title}</strong>.</p>
           ${gradeText ? `<p style="margin:0 0 12px;font-size:18px;font-weight:800;color:#0F6A5B;">الدرجة: ${escapeHtml(gradeText)}</p>` : ''}
           <p style="margin:0;">يمكنك الاطلاع على ملاحظات المعلم داخل بوابتك.</p>`
                : `<p style="margin:0 0 12px;">Hi ${name}, your educator graded <strong>${title}</strong>.</p>
           ${gradeText ? `<p style="margin:0 0 12px;font-size:18px;font-weight:800;color:#0F6A5B;">Score: ${escapeHtml(gradeText)}</p>` : ''}
           <p style="margin:0;">Open your portal to read full teacher feedback.</p>`;
            const text = isAr
                ? `تم تقييم واجبك: ${payload.assignmentTitle || ''} ${gradeText}`
                : `Your assignment ${payload.assignmentTitle || ''} was graded: ${gradeText}`;
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: isAr ? 'تقييم واجب' : 'Graded',
                    heading,
                    bodyHtml,
                    ctaLabel: isAr ? 'عرض الملاحظات' : 'View Feedback',
                    ctaUrl: rawAppUrl,
                }),
            };
        }
        case 'receipt': {
            const plan = escapeHtml(payload.planName || (isAr ? 'باقة Arabic Best Class' : 'Arabic Best Class Plan'));
            const orderNum = escapeHtml(payload.orderNumber || '—');
            const refLine = payload.paymentRef ? escapeHtml(payload.paymentRef) : '';
            const total = typeof payload.totalUsd === 'number' ? `$${payload.totalUsd.toFixed(2)} USD` : '—';
            const isSandbox = payload.paymentMethod === 'sandbox';
            const isBank = payload.paymentMethod === 'bank_transfer';
            const methodLabel = isAr
                ? isBank
                    ? 'تحويل بنكي / محفظة محلية'
                    : isSandbox
                        ? 'اختبار تجريبي (Sandbox)'
                        : 'دفع إلكتروني'
                : isBank
                    ? 'Bank / Wallet Transfer'
                    : isSandbox
                        ? 'Sandbox Evaluation'
                        : 'Online Card Payment';
            const subject = isAr
                ? `إيصال الطلب ${payload.orderNumber || ''} — Arabic Best Class`
                : `Receipt ${payload.orderNumber || ''} — Arabic Best Class`;
            const heading = isAr
                ? isBank
                    ? 'تم استلام طلب التحويل وهو قيد المراجعة'
                    : 'شكراً لاشتراكك! تم تأكيد طلبك'
                : isBank
                    ? 'Transfer request received — pending review'
                    : 'Thank you! Your order is confirmed';
            const bodyHtml = isAr
                ? `<p style="margin:0 0 14px;">مرحباً ${name}، إليك ملخص طلبك:</p>
           <div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:14px 16px;">
             <div><strong>رقم الطلب:</strong> ${orderNum}</div>
             <div><strong>الباقة:</strong> ${plan}</div>
             <div><strong>طريقة الدفع:</strong> ${escapeHtml(methodLabel)}</div>
             ${refLine ? `<div><strong>رقم المرجع:</strong> ${refLine}</div>` : ''}
             <div><strong>الإجمالي:</strong> ${escapeHtml(total)}</div>
           </div>
           ${isSandbox
                    ? '<p style="margin:14px 0 0;font-size:12px;color:#6B7280;">ملاحظة: هذا الطلب أُجري في الوضع التجريبي ولم يتم خصم أي مبلغ حقيقي.</p>'
                    : isBank
                        ? '<p style="margin:14px 0 0;font-size:12px;color:#6B7280;">سيقوم فريق المالية بمراجعة الحوالة وتفعيل اشتراكك وإشعارك بالبريد فور الاعتماد.</p>'
                        : ''}`
                : `<p style="margin:0 0 14px;">Hi ${name}, here is your order summary:</p>
           <div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:14px 16px;">
             <div><strong>Order #:</strong> ${orderNum}</div>
             <div><strong>Plan:</strong> ${plan}</div>
             <div><strong>Method:</strong> ${escapeHtml(methodLabel)}</div>
             ${refLine ? `<div><strong>Reference:</strong> ${refLine}</div>` : ''}
             <div><strong>Total:</strong> ${escapeHtml(total)}</div>
           </div>
           ${isSandbox
                    ? '<p style="margin:14px 0 0;font-size:12px;color:#6B7280;">Note: This order was completed in sandbox mode — no real charge was made.</p>'
                    : isBank
                        ? '<p style="margin:14px 0 0;font-size:12px;color:#6B7280;">Our finance team will verify your transfer and activate your access shortly.</p>'
                        : ''}`;
            const text = isAr
                ? `إيصال طلبك ${payload.orderNumber || ''} - ${payload.planName || ''} - ${total}`
                : `Order receipt ${payload.orderNumber || ''} - ${payload.planName || ''} - ${total}`;
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: isAr ? 'إيصال اشتراك' : 'Order Receipt',
                    heading,
                    bodyHtml,
                    ctaLabel: isAr ? 'العودة إلى البوابة' : 'Go to Portal',
                    ctaUrl: rawAppUrl,
                }),
            };
        }
        case 'payment_status': {
            const approved = payload.decision === 'approved';
            const plan = escapeHtml(payload.planName || (isAr ? 'باقة Arabic Best Class' : 'Arabic Best Class Plan'));
            const orderNum = escapeHtml(payload.orderNumber || '—');
            const total = typeof payload.totalUsd === 'number' ? `$${payload.totalUsd.toFixed(2)} USD` : '—';
            const note = payload.adminNote?.trim() ? escapeHtml(payload.adminNote.trim()) : '';
            const subject = approved
                ? isAr
                    ? `تم تأكيد الدفع وتفعيل اشتراكك (${payload.orderNumber || ''}) — Arabic Best Class 🎉`
                    : `Payment confirmed & access activated (${payload.orderNumber || ''}) — Arabic Best Class`
                : isAr
                    ? `تحديث بخصوص طلب الدفع (${payload.orderNumber || ''}) — Arabic Best Class`
                    : `Update on your payment (${payload.orderNumber || ''}) — Arabic Best Class`;
            const heading = approved
                ? isAr
                    ? `تم تفعيل اشتراكك بنجاح يا ${name}! 🎉`
                    : `Your access is now active, ${name}!`
                : isAr
                    ? 'تعذر تأكيد طلب الدفع حالياً'
                    : 'Payment could not be verified';
            const bodyHtml = approved
                ? `<p style="margin:0 0 12px;">يسعدنا إبلاغك بأن فريق المالية اعتمد طلبك وتم تفعيل صلاحياتك على منصة <strong>أكاديمية Arabic Best Class</strong>.</p>
           <div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:14px 16px;">
             <div><strong>رقم الطلب:</strong> ${orderNum}</div>
             <div><strong>الباقة:</strong> ${plan}</div>
             <div><strong>الإجمالي:</strong> ${escapeHtml(total)}</div>
           </div>
           ${note ? `<div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:12px 14px;margin:12px 0;"><strong>ملاحظة الإدارة:</strong> ${note}</div>` : ''}`
                : `<p style="margin:0 0 12px;">بعد مراجعة طلب الدفع للباقة <strong>${plan}</strong>، تعذر تأكيد العملية في الوقت الحالي.</p>
           ${note ? `<div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:12px 14px;margin:12px 0;"><strong>سبب الرفض / ملاحظة الإدارة:</strong> ${note}</div>` : ''}
           <p style="margin:0;">يمكنك إعادة المحاولة أو التواصل مع الدعم عبر المنصة.</p>`;
            const text = approved
                ? isAr
                    ? `تم تأكيد الدفع للطلب ${payload.orderNumber || ''} وتفعيل اشتراكك في أكاديمية Arabic Best Class.`
                    : `Payment confirmed for order ${payload.orderNumber || ''}. Your access is now active.`
                : isAr
                    ? `تعذر تأكيد الدفع للطلب ${payload.orderNumber || ''} في أكاديمية Arabic Best Class.`
                    : `We could not verify payment for order ${payload.orderNumber || ''}.`;
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: approved
                        ? isAr
                            ? 'دفع معتمد'
                            : 'Payment Verified'
                        : isAr
                            ? 'تحديث الدفع'
                            : 'Payment Update',
                    heading,
                    bodyHtml,
                    ctaLabel: isAr ? 'فتح البوابة' : 'Open Portal',
                    ctaUrl: rawAppUrl,
                }),
            };
        }
        case 'role_request_received': {
            const roleLabel = escapeHtml(payload.requestedRoleLabel || (isAr ? 'معلم' : 'Educator'));
            const subject = isAr
                ? 'تم استلام طلب الانضمام إلى فريق أكاديمية Arabic Best Class ✅'
                : 'We received your Arabic Best Class team application';
            const heading = isAr
                ? `شكراً لتقديمك يا ${name}!`
                : `Thank you for applying, ${name}!`;
            const bodyHtml = isAr
                ? `<p style="margin:0 0 12px;">تم استلام طلب انضمامك إلى <strong>أكاديمية Arabic Best Class</strong> بصفة <strong>${roleLabel}</strong> بنجاح.</p>
           <p style="margin:0;">سيقوم مدير الأكاديمية بمراجعة بياناتك واعتماد الترقية أو الرد عليك قريباً. يمكنك متابعة حالة الطلب من داخل المنصة في أي وقت.</p>`
                : `<p style="margin:0 0 12px;">We have received your application to join <strong>Arabic Best Class Academy</strong> as <strong>${roleLabel}</strong>.</p>
           <p style="margin:0;">Our academy admin will review your details and notify you once a decision is made.</p>`;
            const text = isAr
                ? `تم استلام طلب انضمامك بصفة ${payload.requestedRoleLabel || ''} في أكاديمية Arabic Best Class.`
                : `We received your application for ${payload.requestedRoleLabel || ''} at Arabic Best Class Academy.`;
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: isAr ? 'طلب انضمام' : 'Application Received',
                    heading,
                    bodyHtml,
                    ctaLabel: isAr ? 'فتح المنصة' : 'Open Arabic Best Class',
                    ctaUrl: rawAppUrl,
                }),
            };
        }
        case 'role_request_status': {
            const approved = payload.decision === 'approved';
            const roleLabel = escapeHtml(payload.requestedRoleLabel || (isAr ? 'معلم' : 'Educator'));
            const note = payload.adminNote?.trim() ? escapeHtml(payload.adminNote.trim()) : '';
            const subject = approved
                ? isAr
                    ? `مبارك! تمت الموافقة على انضمامك كـ ${payload.requestedRoleLabel || 'معلم'} في Arabic Best Class 🎉`
                    : `Approved: Welcome to the Arabic Best Class team as ${payload.requestedRoleLabel || 'Educator'}`
                : isAr
                    ? 'تحديث بخصوص طلب الانضمام إلى أكاديمية Arabic Best Class'
                    : 'Update on your Arabic Best Class team application';
            const heading = approved
                ? isAr
                    ? `أهلاً بك في فريق Arabic Best Class يا ${name}! 🎉`
                    : `Welcome to the team, ${name}!`
                : isAr
                    ? `شكراً لاهتمامك بالانضمام إلى أكاديمية Arabic Best Class`
                    : `Update on your application`;
            const bodyHtml = approved
                ? `<p style="margin:0 0 12px;">يسعدنا إبلاغك بأنه تمت الموافقة على طلبك وترقية حسابك إلى صلاحية <strong>${roleLabel}</strong>.</p>
           ${note ? `<div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:12px 14px;margin:12px 0;"><strong>ملاحظة الإدارة:</strong> ${note}</div>` : ''}
           <p style="margin:0;">سجّل الدخول الآن للوصول إلى بوابتك الجديدة والبدء معنا.</p>`
                : `<p style="margin:0 0 12px;">بعد مراجعة طلبك للانضمام بصفة <strong>${roleLabel}</strong>، نعتذر عن عدم إمكانية قبوله في الوقت الحالي.</p>
           ${note ? `<div style="background:#FBF7EE;border:1px solid #EDE5D4;border-radius:12px;padding:12px 14px;margin:12px 0;"><strong>ملاحظة الإدارة:</strong> ${note}</div>` : ''}
           <p style="margin:0;">يمكنك تحديث بياناتك وإعادة التقديم لاحقاً عبر المنصة.</p>`;
            const text = approved
                ? isAr
                    ? `تمت الموافقة على ترقية حسابك إلى ${payload.requestedRoleLabel || ''} في أكاديمية Arabic Best Class.`
                    : `Your account was approved as ${payload.requestedRoleLabel || ''} at Arabic Best Class Academy.`
                : isAr
                    ? `تم رفض طلب انضمامك بصفة ${payload.requestedRoleLabel || ''} حالياً.`
                    : `Your application for ${payload.requestedRoleLabel || ''} was not approved at this time.`;
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: approved
                        ? isAr
                            ? 'تمت الموافقة'
                            : 'Approved'
                        : isAr
                            ? 'تحديث الطلب'
                            : 'Application Update',
                    heading,
                    bodyHtml,
                    ctaLabel: approved
                        ? isAr
                            ? 'الدخول إلى بوابتك'
                            : 'Open Your Portal'
                        : isAr
                            ? 'العودة إلى المنصة'
                            : 'Open Arabic Best Class',
                    ctaUrl: rawAppUrl,
                }),
            };
        }
        case 'test':
        default: {
            const subject = isAr
                ? 'رسالة اختبار من أكاديمية Arabic Best Class ✅'
                : 'Test Email from Arabic Best Class Academy';
            const heading = isAr
                ? 'تم ربط خدمة البريد الإلكتروني بنجاح!'
                : 'Email delivery is working!';
            const bodyHtml = isAr
                ? `<p style="margin:0 0 12px;">مرحباً ${name}،</p>
           <p style="margin:0;">هذه رسالة اختبار للتأكد من أن إرسال الرسائل التلقائية عبر <strong>Resend</strong> يعمل بشكل صحيح في أكاديمية Arabic Best Class.</p>`
                : `<p style="margin:0 0 12px;">Hi ${name},</p>
           <p style="margin:0;">This test confirms that automated email delivery via <strong>Resend</strong> is active on Arabic Best Class Academy.</p>`;
            const text = isAr
                ? 'رسالة اختبار: خدمة البريد الإلكتروني في أكاديمية Arabic Best Class تعمل بنجاح.'
                : 'Test email: Arabic Best Class Academy email delivery is working.';
            return {
                subject,
                text,
                html: wrapLayout({
                    lang: payload.lang,
                    eyebrow: isAr ? 'اختبار البريد' : 'Email Test',
                    heading,
                    bodyHtml,
                    ctaLabel: isAr ? 'فتح لوحة التحكم' : 'Open Admin Console',
                    ctaUrl: rawAppUrl,
                }),
            };
        }
    }
}
