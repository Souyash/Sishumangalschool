(() => {
  // Mobile navigation toggle
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Highlight active page in nav
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    mainNav.querySelectorAll("a:not(.btn)").forEach((link) => {
      const href = link.getAttribute("href");
      if (href === currentFile || (currentFile === "" && href === "index.html")) {
        link.classList.add("active");
      }
    });
  }

  // Scroll Reveal Animations
  const revealElements = document.querySelectorAll(".reveal");
  if (revealElements.length > 0) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealElements.forEach((el) => observer.observe(el));
    } else {
      revealElements.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // Computer Centre "Apply" buttons redirect to admissions.html with pre-selected course
  document.querySelectorAll("[data-enroll-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const courseValue = btn.getAttribute("data-enroll-course") || "";
      const url = `admissions.html?wing=computer&course=${encodeURIComponent(courseValue)}`;
      window.location.href = url;
    });
  });

  // Admissions Page Logic (only runs on admissions.html)
  const tabSchool = document.getElementById("tabSchool");
  const tabComputer = document.getElementById("tabComputer");
  const panelSchool = document.getElementById("panelSchool");
  const panelComputer = document.getElementById("panelComputer");

  if (tabSchool && tabComputer && panelSchool && panelComputer) {
    const schoolError = document.getElementById("schoolError");
    const compError = document.getElementById("compError");
    const compCourseSelect = document.getElementById("compCourse");
    const compAdmissionType = document.getElementById("compAdmissionType");
    const feePreviewText = document.getElementById("feePreviewText");

    const receiptBox = document.getElementById("receiptBox");
    const receiptId = document.getElementById("receiptId");
    const receiptDate = document.getElementById("receiptDate");
    const receiptDetails = document.getElementById("receiptDetails");
    const whatsappSendBtn = document.getElementById("whatsappSendBtn");
    const printSlipBtn = document.getElementById("printSlipBtn");
    const newAppBtn = document.getElementById("newAppBtn");

    let activeWing = "school";

    function switchWing(wing) {
      activeWing = wing;
      receiptBox.hidden = true;

      if (wing === "school") {
        tabSchool.classList.add("active");
        tabSchool.setAttribute("aria-selected", "true");
        tabComputer.classList.remove("active");
        tabComputer.setAttribute("aria-selected", "false");
        panelSchool.classList.add("active");
        panelComputer.classList.remove("active");
      } else {
        tabComputer.classList.add("active");
        tabComputer.setAttribute("aria-selected", "true");
        tabSchool.classList.remove("active");
        tabSchool.setAttribute("aria-selected", "false");
        panelComputer.classList.add("active");
        panelSchool.classList.remove("active");
      }
    }

    function updateFeePreview() {
      const course = compCourseSelect.value;
      const type = compAdmissionType.value;
      if (!course) {
        feePreviewText.textContent = "Select a course above to view admission & monthly fee details.";
        return;
      }
      const discountNote = type.includes("Group")
        ? " + Group Admission Special Discount applicable!"
        : "";
      feePreviewText.textContent = `${course} | ₹500 One-Time Admission Fee${discountNote}`;
    }

    tabSchool.addEventListener("click", () => switchWing("school"));
    tabComputer.addEventListener("click", () => switchWing("computer"));
    compCourseSelect.addEventListener("change", updateFeePreview);
    compAdmissionType.addEventListener("change", updateFeePreview);

    // Read query params (?wing=computer&course=...)
    const params = new URLSearchParams(window.location.search);
    const wingParam = params.get("wing");
    const courseParam = params.get("course");

    if (wingParam === "computer") {
      switchWing("computer");
    } else if (wingParam === "school") {
      switchWing("school");
    }

    if (courseParam) {
      compCourseSelect.value = courseParam;
      updateFeePreview();
    }

    function isValidPhone(phone) {
      return /^[0-9]{10}$/.test(phone.trim());
    }

    function generateAppId(prefix) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      return `${prefix}-2026-${rand}`;
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function showReceipt(appId, rows, whatsappMessage) {
      panelSchool.classList.remove("active");
      panelComputer.classList.remove("active");

      receiptId.textContent = appId;
      receiptDate.textContent = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      receiptDetails.innerHTML = rows
        .map(
          ([label, value]) =>
            `<div class="receipt-row"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`
        )
        .join("");

      whatsappSendBtn.href = `https://wa.me/919732968459?text=${encodeURIComponent(whatsappMessage)}`;
      receiptBox.hidden = false;
      receiptBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    panelSchool.addEventListener("submit", (e) => {
      e.preventDefault();
      schoolError.textContent = "";

      const studentName = document.getElementById("schoolStudentName").value.trim();
      const dob = document.getElementById("schoolDob").value;
      const applyingClass = document.getElementById("schoolClass").value;
      const gender = document.getElementById("schoolGender").value;
      const parentName = document.getElementById("schoolParentName").value.trim();
      const phone = document.getElementById("schoolPhone").value.trim();
      const address = document.getElementById("schoolAddress").value.trim();
      const notes = document.getElementById("schoolNotes").value.trim();

      if (!studentName || !dob || !applyingClass || !gender || !parentName || !address) {
        schoolError.textContent = "Please fill in all required fields marked with *.";
        return;
      }

      if (!isValidPhone(phone)) {
        schoolError.textContent = "Please enter a valid 10-digit mobile number.";
        return;
      }

      const appId = generateAppId("SM-KG");
      const rows = [
        ["Institution Wing", "Shishumangal Model KG School"],
        ["Student Name", studentName],
        ["Date of Birth", dob],
        ["Applying For", applyingClass],
        ["Gender", gender],
        ["Parent / Guardian", parentName],
        ["Mobile Number", phone],
        ["Address", address],
      ];
      if (notes) rows.push(["Notes", notes]);

      const waMsg = [
        `Hello Shishumangaleducation,`,
        `New KG School Admission Application (${appId}):`,
        `Student: ${studentName} (${gender}, DOB: ${dob})`,
        `Class: ${applyingClass}`,
        `Parent: ${parentName}`,
        `Mobile: ${phone}`,
        `Address: ${address}`,
        notes ? `Notes: ${notes}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      showReceipt(appId, rows, waMsg);
    });

    panelComputer.addEventListener("submit", (e) => {
      e.preventDefault();
      compError.textContent = "";

      const studentName = document.getElementById("compStudentName").value.trim();
      const phone = document.getElementById("compPhone").value.trim();
      const course = compCourseSelect.value;
      const admissionType = compAdmissionType.value;
      const qualification = document.getElementById("compQualification").value;
      const guardianName = document.getElementById("compGuardian").value.trim();
      const address = document.getElementById("compAddress").value.trim();

      if (!studentName || !course || !qualification || !guardianName || !address) {
        compError.textContent = "Please fill in all required fields marked with *.";
        return;
      }

      if (!isValidPhone(phone)) {
        compError.textContent = "Please enter a valid 10-digit mobile number.";
        return;
      }

      const appId = generateAppId("SCTC");
      const rows = [
        ["Institution Wing", "SCTC — Shishumangal Computer"],
        ["Student Name", studentName],
        ["Selected Course", course],
        ["Admission Type", admissionType],
        ["Admission Fee", "₹500/- (Includes Dress, Bag, Notebook, Pen)"],
        ["Qualification", qualification],
        ["Guardian Name", guardianName],
        ["Mobile Number", phone],
        ["Address", address],
      ];

      const waMsg = [
        `Hello Shishumangaleducation,`,
        `New SCTC Computer Admission Application (${appId}):`,
        `Student: ${studentName}`,
        `Course: ${course}`,
        `Type: ${admissionType}`,
        `Qualification: ${qualification}`,
        `Guardian: ${guardianName}`,
        `Mobile: ${phone}`,
        `Address: ${address}`,
      ].join("\n");

      showReceipt(appId, rows, waMsg);
    });

    printSlipBtn.addEventListener("click", () => window.print());

    newAppBtn.addEventListener("click", () => {
      panelSchool.reset();
      panelComputer.reset();
      updateFeePreview();
      switchWing(activeWing);
    });
  }

  // Contact Page Quick Enquiry Form
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const contactError = document.getElementById("contactError");
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      contactError.textContent = "";

      const name = document.getElementById("inqName").value.trim();
      const phone = document.getElementById("inqPhone").value.trim();
      const wing = document.getElementById("inqWing").value;
      const message = document.getElementById("inqMessage").value.trim();

      if (!name || !wing || !message) {
        contactError.textContent = "Please fill in all required fields.";
        return;
      }
      if (!/^[0-9]{10}$/.test(phone)) {
        contactError.textContent = "Please enter a valid 10-digit mobile number.";
        return;
      }

      const waMsg = `Hello Shishumangaleducation,\nName: ${name}\nMobile: ${phone}\nWing: ${wing}\nEnquiry: ${message}`;
      window.open(`https://wa.me/919732968459?text=${encodeURIComponent(waMsg)}`, "_blank", "noopener");
    });
  }

  // Gallery Filter & Lightbox (only runs on gallery.html)
  const galleryGrid = document.getElementById("galleryGrid");
  const lightbox = document.getElementById("lightbox");
  if (galleryGrid && lightbox) {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const items = Array.from(galleryGrid.querySelectorAll(".gallery-item"));
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = document.getElementById("lightboxClose");
    const lightboxPrev = document.getElementById("lightboxPrev");
    const lightboxNext = document.getElementById("lightboxNext");

    let visibleItems = [...items];
    let currentIndex = 0;

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const category = btn.getAttribute("data-filter");

        items.forEach((item) => {
          const itemCat = item.getAttribute("data-category");
          if (category === "all" || itemCat === category) {
            item.classList.remove("hidden-item");
          } else {
            item.classList.add("hidden-item");
          }
        });
        visibleItems = items.filter((item) => !item.classList.contains("hidden-item"));
      });
    });

    function openLightbox(index) {
      currentIndex = index;
      const item = visibleItems[currentIndex];
      if (!item) return;
      const img = item.querySelector("img");
      const title = item.querySelector("h3")?.textContent || "";
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = title;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    items.forEach((item) => {
      item.addEventListener("click", () => {
        const idx = visibleItems.indexOf(item);
        if (idx !== -1) openLightbox(idx);
      });
    });

    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    lightboxPrev.addEventListener("click", (e) => {
      e.stopPropagation();
      openLightbox((currentIndex - 1 + visibleItems.length) % visibleItems.length);
    });

    lightboxNext.addEventListener("click", (e) => {
      e.stopPropagation();
      openLightbox((currentIndex + 1) % visibleItems.length);
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        openLightbox((currentIndex - 1 + visibleItems.length) % visibleItems.length);
      }
      if (e.key === "ArrowRight") {
        openLightbox((currentIndex + 1) % visibleItems.length);
      }
    });
  }
})();
