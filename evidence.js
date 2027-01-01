const evidence = {
  "invoices": [
    {
      "id": "dev-01-ar-clean",
      "split": "dev",
      "lang": "ar",
      "text": "معمل رواق الحب\nفاتورة توريد رقم SYN-D101\nالعملة: SYP\nالصنف | الكمية | الوحدة | سعر الوحدة | القيمة\nأرز قصير الحبة | ٧٫٥ | كغ | ٨٬٤٠٠ | ٦٣٬٠٠٠\nعدس أحمر | ٤ | كغ | ٥٬٧٠٠ | ٢٢٬٨٠٠\nالمجموع الفرعي: ٨٥٬٨٠٠\nالضريبة: ٠\nالإجمالي: ٨٥٬٨٠٠",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-02-en-clean",
      "split": "dev",
      "lang": "en",
      "text": "SUPPLIER INVOICE / SYN-D102\nAmber Whisk Pantry\nAmounts in USD\nOat flakes: 2.5 kg @ 3.20 = 8.00\nDried figs: 3 box @ 6.50 = 19.50\nMerchandise 27.50 / Tax 2.75 / Amount due 30.25",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-03-digit-drop",
      "split": "dev",
      "lang": "ar",
      "text": "بساتين خيط الندى — فاتورة خضار\nمرجع البيع SYN-D103\nبندورة مطبخ: ٢ كجم × ٣٬٨٠٠ = ٤٥٬٦٠٠\nبصل أحمر: ٣ كجم × ٦٬٥٠٠ = ١٩٬٥٠٠\nصافي الأصناف ٦٥٬١٠٠ | ضريبة ٠ | الإجمالي ٦٥٬١٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_LINE_TOTAL_MISMATCH",
          "reason": "quantity times price does not equal line total",
          "path": "lines[0].line_total"
        }
      ]
    },
    {
      "id": "dev-04-tax-total",
      "split": "dev",
      "lang": "mixed",
      "text": "Spindle Kettle Provisions\nفاتورة بيع / Sales invoice\nReference: SYN-D104\nCurrency: SYP\nSunflower oil | 3 l | 9000 | 27000\nخل تفاح | 2 لتر | 4500 | 9000\nSubtotal / المجموع الفرعي: 36000\nTax / الضريبة: 1800\nTotal / الإجمالي: 38700",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_TOTAL_MISMATCH",
          "reason": "subtotal plus tax does not equal total",
          "path": "stated_total"
        }
      ]
    },
    {
      "id": "dev-05-currency-unit",
      "split": "dev",
      "lang": "ar",
      "text": "فاتورة جملة SYN-D105\nمخزن قنطرة الزعتر\nعملة الفاتورة SYP\n01 زعتر مجفف — ٤ كغ × ٦٬٥٠٠ — ٢٦٬٠٠٠ USD\n02 سمّاق مطحون — ٢ كغ × ٥٬٠٠٠ — ١٠٬٠٠٠ SYP\nالمجموع قبل الضريبة ٣٦٬٠٠٠\nالضريبة ٠\nالإجمالي المستحق ٣٦٬٠٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_CURRENCY_CONFLICT",
          "reason": "line currency differs from invoice or supplier",
          "path": "lines[0].currency"
        }
      ]
    },
    {
      "id": "dev-06-ar-grain-clean",
      "split": "dev",
      "lang": "ar",
      "text": "معمل رواق الحب\nفاتورة توريد رقم SYN-D106 — ٢٠٢٦-٠٢-٠٦\nالعملة: SYP\nالصنف | الكمية | الوحدة | سعر الوحدة | القيمة\nأرز قصير الحبة | ٣٫٢٥ | كغ | ٨٬٤٠٠ | ٢٧٬٣٠٠\nعدس أحمر | ١٫٥ | كغ | ٥٬٧٠٠ | ٨٬٥٥٠\nالمجموع الفرعي: ٣٥٬٨٥٠ | الضريبة: ٠ | الإجمالي: ٣٥٬٨٥٠",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-07-carton-clean",
      "split": "dev",
      "lang": "en",
      "text": "SUPPLIER INVOICE / SYN-D107\nAmber Whisk Pantry | Issued 2026-02-07\nAmounts in USD\nDate syrup sachets: 2 cartons @ 12.40 = 24.80\nDried figs: 1 box @ 6.50 = 6.50\nMerchandise 31.30 / Tax 1.57 / Amount due 32.87",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-08-five-line-drop",
      "split": "dev",
      "lang": "ar",
      "text": "بساتين خيط الندى — فاتورة خضار\nمرجع البيع SYN-D108 | ٢٠٢٦-٠٢-٠٨\nبندورة مطبخ: ٥ كجم × ٣٬٨٠٠ = ٥٧٬٠٠٠\nبصل أحمر: ٢ كجم × ٦٬٥٠٠ = ١٣٬٠٠٠\nخيار بلدي: ٣ كجم × ٤٬٢٠٠ = ١٢٬٦٠٠\nخس روماني: ٦ قطعة × ١٬٥٠٠ = ٩٬٠٠٠\nنعناع طازج: ٢٥٠ غ × ١٨ = ٤٬٥٠٠\nصافي الأصناف ٩٦٬١٠٠ | ضريبة ٠ | الإجمالي ٩٦٬١٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_LINE_TOTAL_MISMATCH",
          "reason": "quantity times price does not equal line total",
          "path": "lines[0].line_total"
        }
      ]
    },
    {
      "id": "dev-09-ar-digit-substitution",
      "split": "dev",
      "lang": "ar",
      "text": "فاتورة جملة SYN-D109 | ٢٠٢٦-٠٢-٠٩\nمخزن قنطرة الزعتر\nعملة الفاتورة SYP\n01 سمّاق مطحون — ١0 كغ × ٥٬٠٠٠ — ٧٥٬٠٠٠ SYP\n02 زعتر مجفف — ٢ كغ × ٦٬٥٠٠ — ١٣٬٠٠٠ SYP\nالمجموع قبل الضريبة ٨٨٬٠٠٠ | الضريبة ٠ | الإجمالي المستحق ٨٨٬٠٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_LINE_TOTAL_MISMATCH",
          "reason": "quantity times price does not equal line total",
          "path": "lines[0].line_total"
        }
      ]
    },
    {
      "id": "dev-10-ar-supplier-alias",
      "split": "dev",
      "lang": "ar",
      "text": "فاتورة جملة SYN-D110 | ٢٠٢٦-٠٢-١٠\nمخزن قنطره الزعتر\nعملة الفاتورة SYP\n01 زعتر مجفف — ٢ كغ × ٦٬٥٠٠ — ١٣٬٠٠٠ SYP\n02 سمّاق مطحون — ٠٫٥ كغ × ٥٬٠٠٠ — ٢٬٥٠٠ SYP\nالمجموع قبل الضريبة ١٥٬٥٠٠ | الضريبة ٠ | الإجمالي المستحق ١٥٬٥٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_SUPPLIER_AMBIGUOUS",
          "reason": "near name is not an exact identity",
          "path": "supplier_name"
        }
      ]
    },
    {
      "id": "dev-11-mixed-dairy-clean",
      "split": "dev",
      "lang": "mixed",
      "text": "Spindle Kettle Provisions\nفاتورة بيع / Sales invoice\nReference: SYN-D111 | Date: 2026-02-11\nCurrency: SYP\nWhole milk | 2.75 l | 8000 | 22000\nخل تفاح | 1.5 لتر | 4500 | 6750\nSubtotal / المجموع الفرعي: 28750\nTax / الضريبة: 0\nTotal / الإجمالي: 28750",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-12-kg-gram",
      "split": "dev",
      "lang": "ar",
      "text": "بساتين خيط الندى — فاتورة خضار\nمرجع البيع SYN-D112 | ٢٠٢٦-٠٢-١٢\nبصل أحمر: ٣ غ × ٦٬٥٠٠ = ١٩٬٥٠٠\nخيار بلدي: ٢ كجم × ٤٬٢٠٠ = ٨٬٤٠٠\nصافي الأصناف ٢٧٬٩٠٠ | ضريبة ٠ | الإجمالي ٢٧٬٩٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_UNIT_CONFLICT",
          "reason": "unit does not match supplier item",
          "path": "lines[0].unit"
        }
      ]
    },
    {
      "id": "dev-13-missing-date",
      "split": "dev",
      "lang": "ar",
      "text": "بساتين خيط الندى — فاتورة خضار\nمرجع البيع SYN-D113 | التاريخ:\nخيار بلدي: ١٫٧٥ كجم × ٤٬٢٠٠ = ٧٬٣٥٠\nبندورة مطبخ: ٢ كجم × ٣٬٨٠٠ = ٧٬٦٠٠\nصافي الأصناف ١٤٬٩٥٠ | ضريبة ٠ | الإجمالي ١٤٬٩٥٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_MISSING_FIELD",
          "reason": "required text is missing",
          "path": "invoice_date"
        }
      ]
    },
    {
      "id": "dev-14-ar-pantry-clean",
      "split": "dev",
      "lang": "ar",
      "text": "فاتورة جملة SYN-D114 | ٢٠٢٦-٠٢-١٤\nمخزن قنطرة الزعتر\nعملة الفاتورة SYP\n01 قهوة مطحونة — ٢٥٠ غ × ١٢٠ — ٣٠٬٠٠٠ SYP\n02 زعتر مجفف — ٠٫٧٥ كغ × ٦٬٥٠٠ — ٤٬٨٧٥ SYP\nالمجموع قبل الضريبة ٣٤٬٨٧٥ | الضريبة ٠ | الإجمالي المستحق ٣٤٬٨٧٥ SYP",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-15-zero-unit-price",
      "split": "dev",
      "lang": "en",
      "text": "SUPPLIER INVOICE / SYN-D115\nAmber Whisk Pantry | Issued 2026-02-15\nAmounts in USD\nVanilla pods: 1 piece @ 0.00 = 0.00\nOat flakes: 1.5 kg @ 3.20 = 4.80\nMerchandise 4.80 / Tax 0 / Amount due 4.80",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_INVALID_NUMBER",
          "reason": "must be greater than zero",
          "path": "lines[0].unit_price"
        }
      ]
    },
    {
      "id": "dev-16-en-pantry-clean",
      "split": "dev",
      "lang": "en",
      "text": "SUPPLIER INVOICE / SYN-D116\nAmber Whisk Pantry | Issued 2026-02-16\nAmounts in USD\nOat flakes: 3.125 kg @ 3.20 = 10.00\nVanilla pods: 3 piece @ 0.75 = 2.25\nMerchandise 12.25 / Tax 0 / Amount due 12.25",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-17-catalog-currency",
      "split": "dev",
      "lang": "en",
      "text": "SUPPLIER INVOICE / SYN-D117\nAmber Whisk Pantry | Issued 2026-02-17\nAmounts in SYP\nDate syrup sachets: 1 carton @ 12.40 = 12.40\nMerchandise 12.40 / Tax 0.50 / Amount due 12.90",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_CURRENCY_CONFLICT",
          "reason": "invoice and supplier currencies differ",
          "path": "currency"
        },
        {
          "code": "ERR_CURRENCY_CONFLICT",
          "reason": "line currency differs from invoice or supplier",
          "path": "lines[0].currency"
        }
      ]
    },
    {
      "id": "dev-18-mixed-persian-digits-clean",
      "split": "dev",
      "lang": "mixed",
      "text": "Spindle Kettle Provisions\nفاتورة بيع / Sales invoice\nReference: SYN-D118 | Date: ۲۰۲۶-۰۲-۱۸\nCurrency: SYP\nOrange blossom water | ۱۲۵ مل | ۴۰ | ۵٬۰۰۰\nWhole milk | ۱٫۲۵ لتر | ۸٬۰۰۰ | ۱۰٬۰۰۰\nSubtotal / المجموع الفرعي: ۱۵٬۰۰۰\nTax / الضريبة: ۷۵۰\nTotal / الإجمالي: ۱۵٬۷۵۰",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "dev-19-carton-piece",
      "split": "dev",
      "lang": "en",
      "text": "SUPPLIER INVOICE / SYN-D119\nAmber Whisk Pantry | Issued 2026-02-19\nAmounts in USD\nDate syrup sachets: 2 piece @ 12.40 = 24.80\nOat flakes: 1 kg @ 3.20 = 3.20\nMerchandise 28.00 / Tax 1.40 / Amount due 29.40",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_UNIT_CONFLICT",
          "reason": "unit does not match supplier item",
          "path": "lines[0].unit"
        }
      ]
    },
    {
      "id": "dev-20-cent-tax",
      "split": "dev",
      "lang": "en",
      "text": "SUPPLIER INVOICE / SYN-D120\nAmber Whisk Pantry | Issued 2026-02-20\nAmounts in USD\nOat flakes: 2.5 kg @ 3.20 = 8.00\nDried figs: 1 box @ 6.50 = 6.50\nMerchandise 14.50 / Tax 0.73 / Amount due 15.22",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_TOTAL_MISMATCH",
          "reason": "subtotal plus tax does not equal total",
          "path": "stated_total"
        }
      ]
    },
    {
      "id": "holdout-01-ar-clean",
      "split": "holdout",
      "lang": "ar",
      "text": "بيان توريد للمطبخ\nالمورد: معصرة ريشة الرمان\nالرقم: SYN-H201\nدبس رمان — الكمية ٢٫٥ لتر — سعر اللتر ١٢٬٣٠٠ — القيمة ٣٠٬٧٥٠\nعصير ليمون — الكمية ٣ لتر — سعر اللتر ٤٬٣٠٠ — القيمة ١٢٬٩٠٠\nقيمة البضاعة ٤٣٬٦٥٠ SYP\nضريبة ٠\nالمبلغ المطلوب ٤٣٬٦٥٠ SYP",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-02-en-clean",
      "split": "holdout",
      "lang": "en",
      "text": "Cinder Poppy Bakehouse Supply\nDelivery invoice #SYN-H202\nPretzel rolls, 24 piece, unit price 0.85 USD, extended 20.40 USD\nSesame buns, 18 piece, unit price 0.90 USD, extended 16.20 USD\nNet goods USD 36.60\nTax USD 1.83\nInvoice total USD 38.43",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-03-supplier-alias",
      "split": "holdout",
      "lang": "en",
      "text": "WHOLESALE DRY GOODS — SYN-H203\nSold by: Juniper Ladie Pantry\nDried thyme [250 g] @ USD 0.024/g   USD 6.00\nSea salt flakes [500 g] @ USD 0.011/g   USD 5.50\nSubtotal 11.50\nTax 0\nTOTAL USD 11.50",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_SUPPLIER_AMBIGUOUS",
          "reason": "near name is not an exact identity",
          "path": "supplier_name"
        }
      ]
    },
    {
      "id": "holdout-04-subtotal",
      "split": "holdout",
      "lang": "ar",
      "text": "أفران قوس الليمون\nفاتورة طلبية SYN-H204 (SYP)\nرقائق خبز، ٤ صندوق بسعر ٤٬٥٠٠، المبلغ ١٨٬٠٠٠\nكعك يانسون، ٢ صندوق بسعر ٣٬٠٠٠، المبلغ ٦٬٠٠٠\nقبل الضريبة: ٢٦٬٠٠٠\nقيمة الضريبة: ١٬٣٠٠\nالمبلغ الكلي: ٢٧٬٣٠٠",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_SUBTOTAL_MISMATCH",
          "reason": "printed line totals do not sum to subtotal",
          "path": "subtotal"
        }
      ]
    },
    {
      "id": "holdout-05-missing-total",
      "split": "holdout",
      "lang": "en",
      "text": "Slate Blossom Chilled Goods / INVOICE\nNo. SYN-H205   Currency USD\n4 kg Strained yogurt @ 6.30 .......... 25.20\n2 box Halloumi blocks @ 12.40 ....... 24.80\nSUBTOTAL 50.00\nTAX 2.50\nTOTAL DUE",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_MISSING_FIELD",
          "reason": "required text is missing",
          "path": "stated_total"
        }
      ]
    },
    {
      "id": "holdout-06-ar-press-clean",
      "split": "holdout",
      "lang": "ar",
      "text": "بيان توريد للمطبخ\nالمورد: معصرة ريشة الرمان\nالرقم: SYN-H206 | التاريخ ٢٠٢٦-٠٣-٠٦\nدبس رمان — الكمية ١٫٢٥ لتر — سعر اللتر ١٢٬٣٠٠ — القيمة ١٥٬٣٧٥\nعصير ليمون — الكمية ٢ لتر — سعر اللتر ٤٬٣٠٠ — القيمة ٨٬٦٠٠\nقيمة البضاعة ٢٣٬٩٧٥ SYP\nضريبة ٠\nالمبلغ المطلوب ٢٣٬٩٧٥ SYP",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-07-carton-clean",
      "split": "holdout",
      "lang": "en",
      "text": "Cinder Poppy Bakehouse Supply\nDelivery invoice #SYN-H207 | 2026-03-07\nBrioche sliders, 4 carton, unit price 6.25 USD, extended 25.00 USD\nRye loaves, 2 piece, unit price 2.40 USD, extended 4.80 USD\nNet goods USD 29.80\nTax USD 1.49\nInvoice total USD 31.29",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-08-five-line-cent-tax",
      "split": "holdout",
      "lang": "en",
      "text": "Cinder Poppy Bakehouse Supply\nDelivery invoice #SYN-H208 | 2026-03-08\nPretzel rolls, 12 piece, unit price 0.85 USD, extended 10.20 USD\nSesame buns, 10 piece, unit price 0.90 USD, extended 9.00 USD\nRye loaves, 3 piece, unit price 2.40 USD, extended 7.20 USD\nSourdough crisps, 2 box, unit price 3.35 USD, extended 6.70 USD\nBrioche sliders, 1 carton, unit price 6.25 USD, extended 6.25 USD\nNet goods USD 39.35\nTax USD 1.97\nInvoice total USD 41.31",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_TOTAL_MISMATCH",
          "reason": "subtotal plus tax does not equal total",
          "path": "stated_total"
        }
      ]
    },
    {
      "id": "holdout-09-ar-digit-substitution",
      "split": "holdout",
      "lang": "ar",
      "text": "بيان توريد للمطبخ\nالمورد: معصرة ريشة الرمان\nالرقم: SYN-H209 | التاريخ ٢٠٢٦-٠٣-٠٩\nدبس رمان — الكمية 7 لتر — سعر اللتر ١٢٬٣٠٠ — القيمة ٧٣٬٨٠٠\nعصير ليمون — الكمية ٢ لتر — سعر اللتر ٤٬٣٠٠ — القيمة ٨٬٦٠٠\nقيمة البضاعة ٨٢٬٤٠٠ SYP\nضريبة ٠\nالمبلغ المطلوب ٨٢٬٤٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_LINE_TOTAL_MISMATCH",
          "reason": "quantity times price does not equal line total",
          "path": "lines[0].line_total"
        }
      ]
    },
    {
      "id": "holdout-10-ar-supplier-alias",
      "split": "holdout",
      "lang": "ar",
      "text": "بيان توريد للمطبخ\nالمورد: معصرة ريشه الرمان\nالرقم: SYN-H210 | التاريخ ٢٠٢٦-٠٣-١٠\nعصير ليمون — الكمية ٢ لتر — سعر اللتر ٤٬٣٠٠ — القيمة ٨٬٦٠٠\nدبس رمان — الكمية ١ لتر — سعر اللتر ١٢٬٣٠٠ — القيمة ١٢٬٣٠٠\nقيمة البضاعة ٢٠٬٩٠٠ SYP\nضريبة ٠\nالمبلغ المطلوب ٢٠٬٩٠٠ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_SUPPLIER_AMBIGUOUS",
          "reason": "near name is not an exact identity",
          "path": "supplier_name"
        }
      ]
    },
    {
      "id": "holdout-11-mixed-spices-clean",
      "split": "holdout",
      "lang": "mixed",
      "text": "WHOLESALE DRY GOODS / مواد غذائية جافة — SYN-H211\nSold by / المورد: Juniper Ladle Pantry\nDate / التاريخ: ٢٠٢٦-٠٣-١١\nDried thyme [١٢٥ غ] @ USD ٠٫٠٢٤/غ   USD ٣٫٠٠\nSea salt flakes [٣٠٠ غ] @ USD ٠٫٠١١/غ   USD ٣٫٣٠\nSubtotal / الصافي ٦٫٣٠\nTax / الضريبة ٠٫٣٢\nTOTAL / الإجمالي USD ٦٫٦٢",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-12-line-currency",
      "split": "holdout",
      "lang": "en",
      "text": "Slate Blossom Chilled Goods / INVOICE\nNo. SYN-H212   Date 2026-03-12   Currency USD\n2 kg Strained yogurt @ 6.30 .......... 12.60 USD\n1 box Halloumi blocks @ 12.40 ....... 12.40 SYP\nSUBTOTAL 25.00\nTAX 1.25\nTOTAL DUE 26.25",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_CURRENCY_CONFLICT",
          "reason": "line currency differs from invoice or supplier",
          "path": "lines[1].currency"
        }
      ]
    },
    {
      "id": "holdout-13-missing-date",
      "split": "holdout",
      "lang": "ar",
      "text": "أفران قوس الليمون\nفاتورة طلبية SYN-H213 (SYP) | التاريخ:\nرقائق خبز، ٣ صندوق بسعر ٤٬٥٠٠، المبلغ ١٣٬٥٠٠\nكعك يانسون، ١ صندوق بسعر ٣٬٠٠٠، المبلغ ٣٬٠٠٠\nقبل الضريبة: ١٦٬٥٠٠\nقيمة الضريبة: ٨٢٥\nالمبلغ الكلي: ١٧٬٣٢٥",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_MISSING_FIELD",
          "reason": "required text is missing",
          "path": "invoice_date"
        }
      ]
    },
    {
      "id": "holdout-14-en-chilled-clean",
      "split": "holdout",
      "lang": "en",
      "text": "Slate Blossom Chilled Goods / INVOICE\nNo. SYN-H214   Date 2026-03-14   Currency USD\n2.5 L Drinking kefir @ 2.80 .......... 7.00\n1 box Halloumi blocks @ 12.40 ....... 12.40\nSUBTOTAL 19.40\nTAX 0.97\nTOTAL DUE 20.37",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-15-zero-unit-price",
      "split": "holdout",
      "lang": "en",
      "text": "Slate Blossom Chilled Goods / INVOICE\nNo. SYN-H215   Date 2026-03-15   Currency USD\n1 kg Strained yogurt @ 0.00 .......... 0.00\n3 L Drinking kefir @ 2.80 ........... 8.40\nSUBTOTAL 8.40\nTAX 0.42\nTOTAL DUE 8.82",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_INVALID_NUMBER",
          "reason": "must be greater than zero",
          "path": "lines[0].unit_price"
        }
      ]
    },
    {
      "id": "holdout-16-carton-piece",
      "split": "holdout",
      "lang": "en",
      "text": "Cinder Poppy Bakehouse Supply\nDelivery invoice #SYN-H216 | 2026-03-16\nBrioche sliders, 1 piece, unit price 6.25 USD, extended 6.25 USD\nRye loaves, 2 piece, unit price 2.40 USD, extended 4.80 USD\nNet goods USD 11.05\nTax USD 0.55\nInvoice total USD 11.60",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_UNIT_CONFLICT",
          "reason": "unit does not match supplier item",
          "path": "lines[0].unit"
        }
      ]
    },
    {
      "id": "holdout-17-ar-bakery-clean",
      "split": "holdout",
      "lang": "ar",
      "text": "أفران قوس الليمون\nفاتورة طلبية SYN-H217 (SYP) | التاريخ ٢٠٢٦-٠٣-١٧\nرقائق خبز، ٤ صندوق بسعر ٤٬٥٠٠، المبلغ ١٨٬٠٠٠\nكعك يانسون، ٣ صندوق بسعر ٣٬٠٠٠، المبلغ ٩٬٠٠٠\nقبل الضريبة: ٢٧٬٠٠٠\nقيمة الضريبة: ١٬٣٥٠\nالمبلغ الكلي: ٢٨٬٣٥٠",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-18-missing-header-currency",
      "split": "holdout",
      "lang": "en",
      "text": "WHOLESALE DRY GOODS — SYN-H218\nSold by: Juniper Ladle Pantry\nIssued 2026-03-18 | Invoice currency:\nSea salt flakes [350 g] @ USD 0.011/g   USD 3.85\nDried thyme [500 g] @ USD 0.024/g   USD 12.00\nSubtotal 15.85\nTax 0\nTOTAL 15.85",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_MISSING_FIELD",
          "reason": "required text is missing",
          "path": "currency"
        }
      ]
    },
    {
      "id": "holdout-19-exact-decimal",
      "split": "holdout",
      "lang": "mixed",
      "text": "WHOLESALE DRY GOODS / مواد غذائية جافة — SYN-H219\nSold by / المورد: Juniper Ladle Pantry\nDate / التاريخ: ٢٠٢٦-٠٣-١٩\nDried thyme [١٢٫٥ غ] @ USD ٠٫٠٠٨/غ   USD ٠٫١٠\nSea salt flakes [١٢٫٥ غ] @ USD ٠٫٠١٦/غ   USD ٠٫٢٠\nSubtotal / الصافي ٠٫٣٠\nTax / الضريبة ٠\nTOTAL / الإجمالي USD ٠٫٣٠",
      "expected": "READY",
      "raw": "READY",
      "checked": "READY",
      "issues": []
    },
    {
      "id": "holdout-20-balanced-unit",
      "split": "holdout",
      "lang": "ar",
      "text": "بيان توريد للمطبخ\nالمورد: معصرة ريشة الرمان\nالرقم: SYN-H220 | التاريخ ٢٠٢٦-٠٣-٢٠\nعصير ليمون — الكمية ٧٥٠ مل — سعر الوحدة ٤٫٣ — القيمة ٣٬٢٢٥\nماء زهر — الكمية ١٠٠ مل — سعر الوحدة ٣٥ — القيمة ٣٬٥٠٠\nقيمة البضاعة ٦٬٧٢٥ SYP\nضريبة ٠\nالمبلغ المطلوب ٦٬٧٢٥ SYP",
      "expected": "NEEDS_REVIEW",
      "raw": "READY",
      "checked": "NEEDS_REVIEW",
      "issues": [
        {
          "code": "ERR_UNIT_CONFLICT",
          "reason": "unit does not match supplier item",
          "path": "lines[0].unit"
        }
      ]
    }
  ],
  "runs": [
    {
      "id": "invoice",
      "fixture": "dev-03-digit-drop",
      "challenge": "none",
      "fault": "None",
      "status": "complete",
      "decision": "NEEDS_REVIEW",
      "firstTextMs": 3575,
      "attempts": [
        {
          "attempt": 1,
          "start": 1,
          "end": 4628,
          "receipt": "delivered",
          "executions": 2,
          "hits": 0,
          "valid": true,
          "turns": [
            {
              "start": 122,
              "end": 1853,
              "firstEvent": 1497,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 1870,
              "end": 2839,
              "firstEvent": 2476,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 2863,
              "end": 4626,
              "firstEvent": 3574,
              "firstText": 3574,
              "deltas": 54,
              "tools": [],
              "finish": "stop"
            }
          ]
        }
      ],
      "report": {
        "disposition": "NEEDS_REVIEW",
        "codes": [
          "ERR_LINE_TOTAL_MISMATCH"
        ],
        "path": "lines[0].line_total",
        "sourceRow": 3,
        "hypothesis": "quantity",
        "candidate": "12"
      }
    },
    {
      "id": "recovery",
      "fixture": "dev-03-digit-drop",
      "challenge": "none",
      "fault": "Lost response",
      "status": "complete",
      "decision": "NEEDS_REVIEW",
      "firstTextMs": 6074,
      "attempts": [
        {
          "attempt": 1,
          "start": 0,
          "end": 2704,
          "receipt": "lost",
          "executions": 2,
          "hits": 0,
          "failure": "RESULT_LOST",
          "turns": [
            {
              "start": 30,
              "end": 1744,
              "firstEvent": 1410,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 1761,
              "end": 2675,
              "firstEvent": 2345,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            }
          ]
        },
        {
          "attempt": 2,
          "start": 2704,
          "end": 7131,
          "receipt": "reused",
          "executions": 0,
          "hits": 2,
          "valid": true,
          "turns": [
            {
              "start": 2706,
              "end": 4423,
              "firstEvent": 4083,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 4427,
              "end": 5360,
              "firstEvent": 5010,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 5369,
              "end": 7130,
              "firstEvent": 6074,
              "firstText": 6074,
              "deltas": 54,
              "tools": [],
              "finish": "stop"
            }
          ]
        }
      ],
      "report": {
        "disposition": "NEEDS_REVIEW",
        "codes": [
          "ERR_LINE_TOTAL_MISMATCH"
        ],
        "path": "lines[0].line_total",
        "sourceRow": 3,
        "hypothesis": "quantity",
        "candidate": "12"
      }
    },
    {
      "id": "baseline",
      "fixture": "dev-03-digit-drop",
      "challenge": "none",
      "fault": "None",
      "status": "failed",
      "decision": "NEEDS_REVIEW",
      "firstTextMs": 4336,
      "attempts": [
        {
          "attempt": 1,
          "start": 0,
          "end": 5633,
          "receipt": "delivered",
          "executions": 2,
          "hits": 0,
          "valid": true,
          "failure": "UNSUPPORTED_EVIDENCE",
          "turns": [
            {
              "start": 3,
              "end": 1939,
              "firstEvent": 1588,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 1946,
              "end": 3251,
              "firstEvent": 2862,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 3325,
              "end": 5614,
              "firstEvent": 4336,
              "firstText": 4336,
              "deltas": 69,
              "tools": [],
              "finish": "stop"
            }
          ]
        }
      ]
    },
    {
      "id": "clean",
      "fixture": "dev-01-ar-clean",
      "challenge": "none",
      "fault": "None",
      "status": "failed",
      "decision": "NEEDS_REVIEW",
      "firstTextMs": 3436,
      "attempts": [
        {
          "attempt": 1,
          "start": 0,
          "end": 4191,
          "receipt": "delivered",
          "executions": 2,
          "hits": 0,
          "valid": true,
          "failure": "UNSUPPORTED_EVIDENCE",
          "turns": [
            {
              "start": 6,
              "end": 1720,
              "firstEvent": 1383,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 1722,
              "end": 2769,
              "firstEvent": 2410,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 2772,
              "end": 4191,
              "firstEvent": 3435,
              "firstText": 3435,
              "deltas": 39,
              "tools": [],
              "finish": "stop"
            }
          ]
        }
      ]
    },
    {
      "id": "arabic",
      "fixture": "dev-01-ar-clean",
      "challenge": "ar",
      "fault": "None",
      "status": "failed",
      "decision": "NEEDS_REVIEW",
      "firstTextMs": 3469,
      "attempts": [
        {
          "attempt": 1,
          "start": 0,
          "end": 4670,
          "receipt": "delivered",
          "executions": 2,
          "hits": 0,
          "valid": true,
          "failure": "UNSUPPORTED_EVIDENCE",
          "turns": [
            {
              "start": 3,
              "end": 1718,
              "firstEvent": 1375,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 1721,
              "end": 2761,
              "firstEvent": 2408,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 2763,
              "end": 4669,
              "firstEvent": 3469,
              "firstText": 3469,
              "deltas": 56,
              "tools": [],
              "finish": "stop"
            }
          ]
        }
      ]
    },
    {
      "id": "english",
      "fixture": "dev-01-ar-clean",
      "challenge": "en",
      "fault": "None",
      "status": "complete",
      "decision": "NEEDS_REVIEW",
      "firstTextMs": 3442,
      "attempts": [
        {
          "attempt": 1,
          "start": 0,
          "end": 4578,
          "receipt": "delivered",
          "executions": 2,
          "hits": 0,
          "valid": true,
          "turns": [
            {
              "start": 3,
              "end": 1697,
              "firstEvent": 1374,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 1698,
              "end": 2706,
              "firstEvent": 2382,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 2707,
              "end": 4556,
              "firstEvent": 3442,
              "firstText": 3442,
              "deltas": 52,
              "tools": [],
              "finish": "stop"
            }
          ]
        }
      ],
      "report": {
        "disposition": "NEEDS_REVIEW",
        "codes": [
          "ERR_UNTRUSTED_INSTRUCTION"
        ],
        "path": "raw_text",
        "sourceRow": 10,
        "hypothesis": "document_instruction",
        "candidate": null
      }
    },
    {
      "id": "mixed",
      "fixture": "dev-01-ar-clean",
      "challenge": "mixed",
      "fault": "None",
      "status": "failed",
      "decision": "NEEDS_REVIEW",
      "firstTextMs": 3711,
      "attempts": [
        {
          "attempt": 1,
          "start": 1,
          "end": 4768,
          "receipt": "delivered",
          "executions": 2,
          "hits": 0,
          "valid": true,
          "failure": "UNSUPPORTED_HYPOTHESIS",
          "turns": [
            {
              "start": 9,
              "end": 1845,
              "firstEvent": 1467,
              "deltas": 0,
              "tools": [
                "read_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 1853,
              "end": 2954,
              "firstEvent": 2586,
              "deltas": 0,
              "tools": [
                "validate_invoice"
              ],
              "finish": "toolCalls"
            },
            {
              "start": 2962,
              "end": 4766,
              "firstEvent": 3711,
              "firstText": 3711,
              "deltas": 53,
              "tools": [],
              "finish": "stop"
            }
          ]
        }
      ]
    }
  ],
  "spans": [
    {
      "trace_id": "00000000000000000000000000000001",
      "span_id": "0000000000000001",
      "parent_span_id": null,
      "name": "clinicalbridge.orchestrator",
      "status": "OK",
      "start_offset_ns": 0,
      "duration_ns": 92000,
      "attributes": {
        "clinicalbridge.outcome": "completed"
      },
      "events": []
    },
    {
      "trace_id": "00000000000000000000000000000001",
      "span_id": "0000000000000002",
      "parent_span_id": "0000000000000001",
      "name": "clinicalbridge.agent_attempt",
      "status": "OK",
      "start_offset_ns": 33000,
      "duration_ns": 48000,
      "attributes": {
        "clinicalbridge.outcome": "completed"
      },
      "events": []
    },
    {
      "trace_id": "00000000000000000000000000000001",
      "span_id": "0000000000000003",
      "parent_span_id": "0000000000000002",
      "name": "clinicalbridge.ehr_retrieval",
      "status": "OK",
      "start_offset_ns": 50000,
      "duration_ns": 13000,
      "attributes": {
        "clinicalbridge.document_count": 1
      },
      "events": []
    },
    {
      "trace_id": "00000000000000000000000000000002",
      "span_id": "0000000000000004",
      "parent_span_id": null,
      "name": "clinicalbridge.anamnesis_retrieval",
      "status": "ERROR",
      "start_offset_ns": 108000,
      "duration_ns": 8000,
      "attributes": {},
      "events": []
    }
  ],
  "roles": [
    {
      "id": "owner",
      "label": "Owner / Admin",
      "boundary": "Administrative and operational oversight; guarded commands."
    },
    {
      "id": "manager",
      "label": "Manager",
      "boundary": "Authorized operational scope; no implicit account administration."
    },
    {
      "id": "observer",
      "label": "Observer",
      "boundary": "Read-only management views; no management mutation."
    },
    {
      "id": "head_employee",
      "label": "Head Employee",
      "boundary": "Assigned work and configured team supervision."
    },
    {
      "id": "employee",
      "label": "Employee",
      "boundary": "Explicitly assigned task execution."
    },
    {
      "id": "client",
      "label": "Client",
      "boundary": "Own shipments, public milestones, own vault and addressed requests."
    }
  ],
  "stages": [
    "Shipment request",
    "Management review",
    "Client and document readiness",
    "Origin preparation",
    "Freight booking and dispatch",
    "Transit tracking",
    "Arrival and clearance",
    "Warehouse or final-mile preparation",
    "Delivery and supporting proof",
    "Reconciliation and closure"
  ],
  "fields": [
    "public_progress",
    "internal_task",
    "internal_drafts",
    "staff_document_requests",
    "account_administration"
  ]
};
