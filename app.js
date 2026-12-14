let currentPublicInvoice = null;

  document.addEventListener(
    'DOMContentLoaded',
    function () {
      const paymentDate =
        document.getElementById(
          'paymentDate'
        );

      if (paymentDate) {
        const today = new Date()
          .toISOString()
          .split('T')[0];

        paymentDate.max = today;
      }

      const prefill = window.JIP_PAYMENT_PREFILL || {};
      if (prefill.articleId && prefill.invoiceNumber) {
        setPublicInputValue('publicArticleId', prefill.articleId);
        setPublicInputValue('publicInvoiceNumber', prefill.invoiceNumber);
        setTimeout(function () {
          const form = document.getElementById('invoiceLookupForm');
          if (form) form.requestSubmit();
        }, 100);
      }
    }
  );

  function showPublicLoading(message) {
    const overlay =
      document.getElementById(
        'publicLoading'
      );

    const messageElement =
      document.getElementById(
        'publicLoadingText'
      );

    if (messageElement) {
      messageElement.textContent =
        message || 'Processing...';
    }

    if (overlay) {
      overlay.hidden = false;
    }
  }

  function hidePublicLoading() {
    const overlay =
      document.getElementById(
        'publicLoading'
      );

    if (overlay) {
      overlay.hidden = true;
    }
  }

  function showPublicMessage(
    message,
    type
  ) {
    const messageBox =
      document.getElementById(
        'publicMessage'
      );

    if (!messageBox) {
      return;
    }

    messageBox.textContent = message;
    messageBox.className =
      'message-box ' +
      (type === 'success'
        ? 'success'
        : 'error');

    messageBox.hidden = false;

    messageBox.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }

  function hidePublicMessage() {
    const messageBox =
      document.getElementById(
        'publicMessage'
      );

    if (messageBox) {
      messageBox.hidden = true;
      messageBox.textContent = '';
      messageBox.className =
        'message-box';
    }
  }

  function getPublicInputValue(id) {
    const element =
      document.getElementById(id);

    return element
      ? String(element.value || '').trim()
      : '';
  }

  function setPublicInputValue(
    id,
    value
  ) {
    const element =
      document.getElementById(id);

    if (element) {
      element.value =
        value === null ||
        value === undefined
          ? ''
          : value;
    }
  }

  function lookupPublicInvoice(event) {
    event.preventDefault();

    hidePublicMessage();

    const articleId =
      getPublicInputValue(
        'publicArticleId'
      );

    const invoiceNumber =
      getPublicInputValue(
        'publicInvoiceNumber'
      );

    if (!articleId) {
      showPublicMessage(
        'Article ID is required.',
        'error'
      );
      return;
    }

    if (!invoiceNumber) {
      showPublicMessage(
        'Invoice Number is required.',
        'error'
      );
      return;
    }

    showPublicLoading(
      'Checking Article ID and Invoice...'
    );

    window.JIP_API.call(
      'getPublicPaymentInvoice',
      [articleId, invoiceNumber],
      '',
      60000
    ).then(handlePublicInvoiceLoaded).catch(handlePublicInvoiceError);
  }

  function handlePublicInvoiceLoaded(
    result
  ) {
    hidePublicLoading();

    if (
      !result ||
      !result.success ||
      !result.invoice
    ) {
      handlePublicInvoiceError(
        new Error(
          'Invoice data not found.'
        )
      );
      return;
    }

    currentPublicInvoice =
      result.invoice;

    setPublicInputValue(
      'paymentArticleId',
      currentPublicInvoice.articleId
    );

    setPublicInputValue(
      'paymentInvoiceNumber',
      currentPublicInvoice.invoiceNumber
    );

    setPublicInputValue(
      'paymentArticleTitle',
      currentPublicInvoice.title
    );

    setPublicInputValue(
      'paymentExpectedTotal',
      currentPublicInvoice
        .totalAmountDisplay
    );

    setPublicInputValue(
      'paymentAmountPaid',
      currentPublicInvoice.totalAmount
    );

    const paymentSection =
      document.getElementById(
        'paymentFormSection'
      );

    const successSection =
      document.getElementById(
        'paymentSuccessSection'
      );

    if (successSection) {
      successSection.hidden = true;
    }

    if (paymentSection) {
      paymentSection.hidden = false;

      paymentSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }

    showPublicMessage(
      'Invoice found. Please complete payment information.',
      'success'
    );
  }

  function getPublicWarningMessage(
  error,
  fallbackMessage
) {
  const rawMessage =
    error && error.message
      ? error.message
      : fallbackMessage;

  const cleanMessage = String(
    rawMessage || ''
  ).replace(
    /^Error:\s*/i,
    ''
  );

  return 'WARNING: ' + cleanMessage;
}

function handlePublicInvoiceError(error) {
  hidePublicLoading();
  currentPublicInvoice = null;

  const paymentSection =
    document.getElementById(
      'paymentFormSection'
    );

  if (paymentSection) {
    paymentSection.hidden = true;
  }

  showPublicMessage(
    getPublicWarningMessage(
      error,
      'The Article ID or Invoice Number is incorrect.'
    ),
    'error'
  );
}

  function resetPublicPaymentForm() {
    const lookupForm =
      document.getElementById(
        'invoiceLookupForm'
      );

    const paymentForm =
      document.getElementById(
        'publicPaymentForm'
      );

    const paymentSection =
      document.getElementById(
        'paymentFormSection'
      );

    const successSection =
      document.getElementById(
        'paymentSuccessSection'
      );

    if (lookupForm) {
      lookupForm.reset();
    }

    if (paymentForm) {
      paymentForm.reset();
    }

    if (paymentSection) {
      paymentSection.hidden = true;
    }

    if (successSection) {
      successSection.hidden = true;
    }

    currentPublicInvoice = null;
    hidePublicMessage();

    const articleIdInput =
      document.getElementById(
        'publicArticleId'
      );

    if (articleIdInput) {
      articleIdInput.focus();
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
  function readPublicFileAsBase64(file) {
  return new Promise(function (
    resolve,
    reject
  ) {
    const reader = new FileReader();

    reader.onload = function () {
      const result = String(
        reader.result || ''
      );

      const base64 = result.indexOf(',') >= 0
        ? result.split(',')[1]
        : '';

      if (!base64) {
        reject(
          new Error(
            'Proof of Payment failed to read.'
          )
        );
        return;
      }

      resolve(base64);
    };

    reader.onerror = function () {
      reject(
        new Error(
          'Proof of Payment failed to read.'
        )
      );
    };

    reader.readAsDataURL(file);
  });
}

async function submitPublicPayment(event) {
  event.preventDefault();
  hidePublicMessage();

  if (!currentPublicInvoice) {
    showPublicMessage(
      'Show the invoice first.',
      'error'
    );
    return;
  }

  const form =
    document.getElementById(
      'publicPaymentForm'
    );

  if (!form || !form.reportValidity()) {
    return;
  }

  const fileInput =
    document.getElementById(
      'paymentProofFile'
    );

  const file =
    fileInput &&
    fileInput.files &&
    fileInput.files.length
      ? fileInput.files[0]
      : null;

  if (!file) {
    showPublicMessage(
      'Proof of Payment must be uploaded.',
      'error'
    );
    return;
  }

  const allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png'
  ];

  if (
    allowedMimeTypes.indexOf(
      file.type
    ) === -1
  ) {
    showPublicMessage(
      'File format must be PDF, JPG, JPEG, or PNG.',
      'error'
    );
    return;
  }

  const maximumFileSize =
    1 * 1024 * 1024;

  if (file.size > maximumFileSize) {
    showPublicMessage(
      'Maximum Proof of Payment size is 1 MB.',
      'error'
    );
    return;
  }

  const amountPaid = Number(
    getPublicInputValue(
      'paymentAmountPaid'
    )
  ) || 0;

  if (amountPaid <= 0) {
    showPublicMessage(
      'Amount Paid must be more than 0.',
      'error'
    );
    return;
  }

  if (
    amountPaid !==
    Number(currentPublicInvoice.totalAmount)
  ) {
    const continueSubmission =
      window.confirm(
        'Amount Paid is different from Total Amount invoice. ' +
        'Do you still want to send confirmation?'
      );

    if (!continueSubmission) {
      return;
    }
  }

  showPublicLoading(
    'Upload proof and save confirmation...'
  );

  try {
    const base64 =
      await readPublicFileAsBase64(file);

    const payload = {
      articleId:
        currentPublicInvoice.articleId,

      invoiceNumber:
        currentPublicInvoice.invoiceNumber,

      payerName:
        getPublicInputValue(
          'paymentPayerName'
        ),

      payerEmail:
        document.getElementById(
          'payerEmail'
        ).value.trim(),

      paymentDate:
        getPublicInputValue(
          'paymentDate'
        ),

      amountPaid: amountPaid,

      paymentVia:
        getPublicInputValue(
          'paymentVia'
        ),

      bankName:
        getPublicInputValue(
          'paymentBankName'
        ),

      file: {
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        base64: base64
      }
    };

    window.JIP_API.call(
      'submitPublicPayment',
      [payload],
      '',
      180000
    ).then(handlePublicPaymentSubmitted).catch(handlePublicPaymentSubmitError);
  } catch (error) {
    handlePublicPaymentSubmitError(
      error
    );
  }
}

function handlePublicPaymentSubmitted(
  result
) {
  hidePublicLoading();

  if (!result || !result.success) {
    handlePublicPaymentSubmitError(
      new Error(
        'Payment Confirmation failed to send.'
      )
    );
    return;
  }

  const paymentSection =
    document.getElementById(
      'paymentFormSection'
    );

  const successSection =
    document.getElementById(
      'paymentSuccessSection'
    );

  const confirmationCode =
    document.getElementById(
      'publicConfirmationCode'
    );

  if (paymentSection) {
    paymentSection.hidden = true;
  }

  if (confirmationCode) {
    confirmationCode.textContent =
      result.confirmationCode || '';
  }

  if (successSection) {
    successSection.hidden = false;
  }

  const paymentForm =
    document.getElementById(
      'publicPaymentForm'
    );

  if (paymentForm) {
    paymentForm.reset();
  }

  currentPublicInvoice = null;

  showPublicMessage(
    result.message ||
      'Payment Confirmation Sent Successfully.',
    'success'
  );

  if (successSection) {
    successSection.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }
}

function handlePublicPaymentSubmitError(error) {
  hidePublicLoading();

  showPublicMessage(
    getPublicWarningMessage(
      error,
      'The payment confirmation could not be submitted.'
    ),
    'error'
  );
}
