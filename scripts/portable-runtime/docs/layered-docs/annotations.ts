import { colorPickerPrimitiveDocsAuthoredExamples } from "./examples.js";
import type {
  ComponentGroupMetadata,
  DocsPageStatus,
  PrimitiveDocsEnrichment,
  StyledDocsAnnotation,
} from "./types.js";

const componentPage = (slug: string, status: DocsPageStatus = "published") => ({
  status,
  path: `/docs/components/${slug}/`,
});

export const componentGroups = [
  {
    id: "form-input",
    title: "Form & Input",
    description: "Collect and validate user input.",
    order: 10,
    aliases: ["forms", "inputs", "controls"],
  },
  {
    id: "navigation",
    title: "Navigation",
    description: "Move users through pages, sections, and app states.",
    order: 20,
    aliases: ["menus", "routing"],
  },
  {
    id: "overlay-disclosure",
    title: "Overlay & Disclosure",
    description: "Reveal additional information or contextual actions.",
    order: 30,
    aliases: ["overlays", "disclosure", "dialogs"],
  },
  {
    id: "feedback-status",
    title: "Feedback & Status",
    description: "Communicate progress, outcomes, and loading states.",
    order: 40,
    aliases: ["feedback", "status", "loading"],
  },
  {
    id: "layout-structure",
    title: "Layout & Structure",
    description: "Build consistent spatial structure and content organization.",
    order: 50,
    aliases: ["layout", "structure"],
  },
  {
    id: "content-media",
    title: "Content & Media",
    description: "Present media, rich text, and supporting UI metadata.",
    order: 60,
    aliases: ["content", "media"],
  },
] as const satisfies readonly ComponentGroupMetadata[];

export const styledDocsAnnotations: Record<string, StyledDocsAnnotation> = {
  accordion: {
    groupId: "overlay-disclosure",
    docsPage: componentPage("accordion"),
    foundation: { type: "direct-primitive" },
  },
  alert: {
    groupId: "feedback-status",
    docsPage: componentPage("alert"),
    foundation: { type: "styled-only" },
  },
  "alert-dialog": {
    groupId: "overlay-disclosure",
    docsPage: componentPage("alert-dialog"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      AlertDialogTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
      AlertDialogAction: {
        props: { asChild: { visualOwnership: "preserves-styled-identity" } },
      },
      AlertDialogCancel: {
        props: { asChild: { visualOwnership: "preserves-styled-identity" } },
      },
    },
  },
  "aspect-ratio": {
    groupId: "layout-structure",
    docsPage: componentPage("aspect-ratio"),
    foundation: { type: "styled-only" },
  },
  avatar: {
    groupId: "content-media",
    docsPage: componentPage("avatar"),
    foundation: { type: "direct-primitive" },
  },
  badge: {
    groupId: "content-media",
    docsPage: componentPage("badge"),
    foundation: { type: "styled-only" },
    styledApi: {
      Badge: {
        props: {
          appearance: {
            description:
              "Selects whether the Badge uses solid, soft, outlined, text, or frosted chrome.",
          },
          eyebrow: {
            description: "Applies uppercase tracking for compact eyebrow labels.",
          },
          tone: {
            description: "Selects the semantic color family used by composed Badge appearances.",
          },
        },
      },
    },
  },
  breadcrumb: {
    groupId: "navigation",
    docsPage: componentPage("breadcrumb"),
    foundation: { type: "styled-only" },
    styledApi: {
      BreadcrumbLink: {
        props: {
          asChild: {
            visualOwnership: "delegates-appearance",
            description:
              "Delegates markup and visual ownership to the child rather than preserving the native link recipe.",
          },
        },
      },
    },
  },
  button: {
    groupId: "form-input",
    docsPage: componentPage("button"),
    foundation: {
      type: "mixed-conditional",
      reason: "The styled surface can render as a primitive button or as a styled link.",
    },
  },
  "button-group": {
    groupId: "form-input",
    docsPage: componentPage("button-group"),
    foundation: { type: "styled-only" },
  },
  carousel: {
    groupId: "content-media",
    docsPage: componentPage("carousel"),
    foundation: { type: "direct-primitive" },
  },
  chart: {
    groupId: "content-media",
    docsPage: componentPage("chart"),
    foundation: { type: "direct-primitive" },
    aliases: ["TanStack Charts", "graph", "data visualization"],
    styledApi: {
      ChartTooltipContent: {
        props: {
          labelClassName: {
            description: "Adds classes to the tooltip label heading.",
            frameworks: ["react"],
          },
          labelClass: {
            description: "Adds classes to the tooltip label heading.",
            frameworks: ["astro"],
          },
        },
      },
    },
  },
  card: {
    groupId: "layout-structure",
    docsPage: componentPage("card"),
    foundation: { type: "styled-only" },
  },
  checkbox: {
    groupId: "form-input",
    docsPage: componentPage("checkbox"),
    foundation: { type: "direct-primitive" },
  },
  "color-picker": {
    groupId: "form-input",
    docsPage: componentPage("color-picker"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      ColorPicker: {
        props: {
          format: { description: "Sets the editable color format." },
          dir: { description: "Sets the picker direction explicitly." },
          clearable: {
            description: "Allows an empty value and includes the default Clear action.",
          },
          inline: { description: "Renders the complete editor without a Popover shell." },
          formats: { description: "Restricts and orders the available color formats." },
          formatControl: {
            description: "Chooses a styled, native, or absent format control.",
          },
          showEyeDropper: { description: "Shows the EyeDropper trigger when supported." },
          showValueText: { description: "Shows the formatted value beside the trigger swatch." },
          swatches: { description: "Adds suggested colors to the default editor." },
          openLabel: {
            description:
              'Sets the accessible label of the trigger. The open color editor takes its name from the trigger too. Defaults to "Open color picker". With `label="Brand"`, the default is "Open brand picker".',
          },
          clearLabel: {
            description:
              'Sets the text of the built-in Clear button. The text is also its accessible name. Defaults to "Clear".',
          },
        },
      },
      ColorPickerTrigger: {
        props: {
          showValueText: { description: "Shows the formatted value beside the trigger swatch." },
        },
      },
      ColorPickerContent: {
        props: {
          showEyeDropper: { description: "Shows the EyeDropper trigger when supported." },
          clearLabel: {
            description:
              'Sets the text of the built-in Clear button. The text is also its accessible name. Defaults to "Clear".',
          },
        },
      },
      ColorPickerChannelSlider: {
        props: { channel: { description: "Selects the channel rendered by this slider." } },
      },
      ColorPickerChannelInput: {
        props: { channel: { description: "Selects the channel edited by this input." } },
      },
      ColorPickerInput: {
        props: {
          formatControl: {
            description: "Chooses a styled, native, or absent format control.",
          },
          formatContentSize: {
            description: "Sets the independently portaled format Select popup size.",
          },
        },
      },
    },
  },
  "checkbox-group": {
    groupId: "form-input",
    docsPage: componentPage("checkbox-group"),
    foundation: { type: "direct-primitive" },
  },
  combobox: {
    groupId: "form-input",
    docsPage: componentPage("combobox"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      ComboboxClear: {
        props: { asChild: { visualOwnership: "preserves-styled-identity" } },
      },
      ComboboxTrigger: {
        props: { asChild: { visualOwnership: "preserves-styled-identity" } },
      },
    },
  },
  collapsible: {
    groupId: "overlay-disclosure",
    docsPage: componentPage("collapsible"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      CollapsibleTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
    },
  },
  "context-menu": {
    groupId: "overlay-disclosure",
    docsPage: componentPage("context-menu"),
    foundation: { type: "direct-primitive" },
  },
  dialog: {
    groupId: "overlay-disclosure",
    docsPage: componentPage("dialog"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      DialogTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
      DialogClose: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
    },
  },
  dropdown: {
    groupId: "navigation",
    docsPage: componentPage("dropdown"),
    foundation: {
      type: "renamed-primitive",
      reason: "The styled docs use the Dropdown name while the behavior primitive is menu.",
    },
    aliases: ["Dropdown"],
    styledApi: {
      DropdownTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
    },
  },
  dropzone: {
    groupId: "form-input",
    docsPage: componentPage("dropzone"),
    foundation: { type: "direct-primitive" },
  },
  field: {
    groupId: "form-input",
    docsPage: componentPage("field"),
    foundation: {
      type: "composite",
      reason: "The styled field layer combines field and fieldset primitives.",
    },
    styledApi: {
      Field: {
        props: {
          errorVisibility: {
            description:
              "Selects whether semantic change, blur, submit, or manual validation reveals errors; inherits the owning Form policy when omitted.",
            type: '"blur" | "change" | "manual" | "submit"',
          },
          revalidationTiming: {
            description:
              "After an owning Form submission attempt, replaces validationTiming with semantic change, blur, submit, or manual validation; inherits the owning Form policy when omitted.",
            type: '"blur" | "change" | "manual" | "submit"',
          },
          validationTiming: {
            description:
              "Selects semantic change, blur, submit, or manual validation before an owning Form submission attempt; inherits the owning Form policy when omitted.",
            type: '"blur" | "change" | "manual" | "submit"',
          },
        },
      },
    },
  },
  form: {
    groupId: "form-input",
    docsPage: componentPage("form"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      Form: {
        props: {
          options: {
            frameworks: ["react"],
            description:
              "Configures custom field and form validators, asynchronous validation, debounce, managed submission, and external-error reset behavior.",
            type: "FormOptions",
          },
          errors: {
            frameworks: ["react"],
            description:
              "Supplies external field and form errors, including server validation results. Replace the value to update errors or clear it to remove previously supplied errors.",
            type: "FormExternalErrors",
          },
          errorOptions: {
            frameworks: ["react"],
            description:
              "Controls the visibility of supplied errors and whether editing a field clears them.",
            type: "FormExternalErrorOptions",
          },
          errorVisibility: {
            defaultValue: '"submit"',
            description:
              "Selects whether semantic change, blur, submit, or manual validation reveals errors; defaults to submit.",
            type: '"blur" | "change" | "manual" | "submit"',
          },
          revalidationTiming: {
            defaultValue: '"change"',
            description:
              "After a Form submission attempt, replaces validationTiming with semantic change, blur, submit, or manual validation; defaults to change.",
            type: '"blur" | "change" | "manual" | "submit"',
          },
          validationTiming: {
            defaultValue: '"submit"',
            description:
              "Selects semantic change, blur, submit, or manual validation before a Form submission attempt; defaults to submit.",
            type: '"blur" | "change" | "manual" | "submit"',
          },
        },
      },
    },
  },
  "hover-card": {
    groupId: "overlay-disclosure",
    docsPage: componentPage("hover-card"),
    foundation: {
      type: "renamed-primitive",
      reason: "The styled docs use Hover Card while the primitive is preview-card.",
    },
    aliases: ["preview-card", "Preview Card"],
    styledApi: {
      HoverCardTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
    },
  },
  image: {
    groupId: "content-media",
    docsPage: componentPage("image"),
    foundation: {
      type: "styled-only",
      reason: "Image is an Astro-specific styled integration and has no Starwind primitive.",
    },
    frameworkAvailability: {
      react: {
        status: "framework-native",
        reason: "React projects should use the framework or app router image primitive instead.",
      },
    },
    aliases: ["astro:assets", "Picture", "responsive image"],
  },
  input: {
    groupId: "form-input",
    docsPage: componentPage("input"),
    foundation: { type: "direct-primitive" },
  },
  "input-group": {
    groupId: "form-input",
    docsPage: componentPage("input-group"),
    foundation: { type: "styled-only" },
  },
  "input-otp": {
    groupId: "form-input",
    docsPage: componentPage("input-otp"),
    foundation: { type: "direct-primitive" },
  },
  item: {
    groupId: "layout-structure",
    docsPage: componentPage("item"),
    foundation: { type: "styled-only" },
  },
  kbd: {
    groupId: "content-media",
    docsPage: componentPage("kbd"),
    foundation: { type: "styled-only" },
  },
  label: {
    groupId: "form-input",
    docsPage: componentPage("label"),
    foundation: { type: "styled-only" },
  },
  "native-select": {
    groupId: "form-input",
    docsPage: componentPage("native-select"),
    foundation: { type: "styled-only" },
    styledApi: {
      NativeSelect: {
        props: {
          htmlSize: {
            description:
              "Sets how many options are visible at once. A value of 2 or more displays a listbox. Use multiple to allow more than one selection.",
          },
        },
      },
    },
  },
  "navigation-menu": {
    groupId: "navigation",
    docsPage: componentPage("navigation-menu"),
    foundation: { type: "direct-primitive" },
    aliases: ["Navigation Menu", "mega menu", "navbar menu"],
    styledApi: {
      NavigationMenu: {
        props: {
          size: {
            description:
              "Sets the visual size of native styled triggers, List spacing, indicators, and top-level Links using navigationMenuTriggerStyle().",
          },
          contentSize: {
            description:
              "Sets the independently portaled popup content size and defaults to the resolved Navigation Menu size.",
          },
        },
      },
      NavigationMenuPositioner: {
        props: {
          size: {
            description:
              "Sets the popup content size when rendering NavigationMenuPositioner directly.",
          },
        },
      },
      NavigationMenuTrigger: {
        props: {
          asChild: {
            visualOwnership: "delegates-appearance",
            description:
              "Delegates markup and complete visual ownership to the child while retaining Navigation Menu behavior and accessibility wiring.",
          },
        },
      },
    },
  },
  pagination: {
    groupId: "navigation",
    docsPage: componentPage("pagination"),
    foundation: { type: "styled-only" },
    styledApi: {
      PaginationLink: {
        props: { size: { include: true } },
      },
      PaginationPrevious: {
        props: { size: { include: true } },
      },
      PaginationNext: {
        props: { size: { include: true } },
      },
    },
  },
  popover: {
    groupId: "overlay-disclosure",
    docsPage: componentPage("popover"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      PopoverTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
    },
  },
  progress: {
    groupId: "feedback-status",
    docsPage: componentPage("progress"),
    foundation: { type: "direct-primitive" },
  },
  prose: {
    groupId: "content-media",
    docsPage: componentPage("prose"),
    foundation: { type: "styled-only" },
  },
  "radio-group": {
    groupId: "form-input",
    docsPage: componentPage("radio-group"),
    foundation: {
      type: "composite",
      reason: "The styled radio group combines group-level behavior with individual radio items.",
    },
  },
  "scroll-area": {
    groupId: "layout-structure",
    docsPage: componentPage("scroll-area"),
    foundation: { type: "direct-primitive" },
  },
  select: {
    groupId: "form-input",
    docsPage: componentPage("select"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      SelectTrigger: {
        props: {
          asChild: { visualOwnership: "preserves-styled-identity" },
          placeholder: {
            description:
              "Provides fallback text for the value element generated inside the trigger.",
          },
        },
      },
    },
  },
  separator: {
    groupId: "layout-structure",
    docsPage: componentPage("separator"),
    foundation: { type: "styled-only" },
  },
  sheet: {
    groupId: "overlay-disclosure",
    docsPage: componentPage("sheet"),
    foundation: {
      type: "renamed-primitive",
      reason: "The styled docs use Sheet while the behavior primitive is drawer.",
    },
    aliases: ["drawer", "Drawer"],
    styledApi: {
      SheetTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
      SheetClose: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
    },
  },
  sidebar: {
    groupId: "navigation",
    docsPage: componentPage("sidebar"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      SidebarGroupLabel: {
        props: {
          asChild: {
            visualOwnership: "preserves-styled-identity",
            description:
              "Preserves the Sidebar Group Label recipe on its existing wrapper while rendering the supplied child inside it.",
          },
        },
      },
      SidebarMenuButton: {
        props: {
          asChild: { visualOwnership: "preserves-styled-identity" },
          tooltip: {
            description: "Provides collapsed-sidebar tooltip text for this menu button.",
          },
        },
      },
    },
  },
  skeleton: {
    groupId: "feedback-status",
    docsPage: componentPage("skeleton"),
    foundation: { type: "styled-only" },
  },
  slider: {
    groupId: "form-input",
    docsPage: componentPage("slider"),
    foundation: { type: "direct-primitive" },
  },
  spinner: {
    groupId: "feedback-status",
    docsPage: componentPage("spinner"),
    foundation: { type: "styled-only" },
  },
  switch: {
    groupId: "form-input",
    docsPage: componentPage("switch"),
    foundation: { type: "direct-primitive" },
  },
  table: {
    groupId: "layout-structure",
    docsPage: componentPage("table"),
    foundation: { type: "styled-only" },
    styledApi: {
      Table: {
        props: {
          containerLabel: {
            description:
              "Names the scroll region when the table overflows horizontally. This overrides the table’s accessible name. If you omit it, the region uses the table’s label or caption, or “Table” if neither is available.",
          },
        },
      },
    },
  },
  tabs: {
    groupId: "navigation",
    docsPage: componentPage("tabs"),
    foundation: { type: "direct-primitive" },
  },
  textarea: {
    groupId: "form-input",
    docsPage: componentPage("textarea"),
    foundation: { type: "styled-only" },
  },
  "theme-toggle": {
    groupId: "navigation",
    docsPage: componentPage("theme-toggle"),
    foundation: { type: "styled-only" },
    styledApi: {
      ThemeToggle: {
        props: {
          syncGroup: {
            description: "Synchronizes pressed state across Theme Toggles in the same named group.",
          },
        },
      },
    },
  },
  toast: {
    groupId: "feedback-status",
    docsPage: componentPage("toast"),
    foundation: { type: "direct-primitive" },
  },
  toggle: {
    groupId: "form-input",
    docsPage: componentPage("toggle"),
    foundation: { type: "direct-primitive" },
  },
  "toggle-group": {
    groupId: "form-input",
    docsPage: componentPage("toggle-group"),
    foundation: {
      type: "composite",
      reason: "The styled toggle group combines group-level behavior with individual toggle items.",
    },
  },
  tooltip: {
    groupId: "overlay-disclosure",
    docsPage: componentPage("tooltip"),
    foundation: { type: "direct-primitive" },
    styledApi: {
      TooltipTrigger: {
        props: { asChild: { visualOwnership: "delegates-appearance" } },
      },
    },
  },
  video: {
    groupId: "content-media",
    docsPage: componentPage("video"),
    foundation: { type: "styled-only" },
  },
};

export const primitiveDocsEnrichment: Record<string, PrimitiveDocsEnrichment> = {
  accordion: {
    liveDemo: true,
    summary:
      "Use Accordion to organize a set of sections that readers can expand. The headers open their panels and support keyboard navigation between sections.",
  },
  "alert-dialog": {
    liveDemo: true,
    summary:
      "Use Alert Dialog when someone must respond before continuing, such as confirming a deletion. It keeps focus inside the dialog while the person makes that choice.",
  },
  avatar: {
    liveDemo: true,
    summary:
      "Use Avatar to show a person or account image. The fallback can show initials while the image loads or when it fails to load.",
  },
  carousel: {
    liveDemo: true,
    summary:
      "Use Carousel to browse a row of images or cards. The previous and next buttons move through the slides and update as you reach either end.",
  },
  chart: {
    liveDemo: true,
    summary:
      "Use Chart to draw bar, line, area, pie, radar and radial charts from your data and series config. Add parts such as Bar, XAxis and Grid to describe the chart. For a chart that the parts cannot draw, pass a TanStack Charts chart module. People can read values in a tooltip with the pointer or the keyboard, and the legend can hide a series.",
    behaviorNotes: [
      "A Legend toggles series only when a Surface renders under the same Root, because the Surface starts the Runtime controller. Without a Surface, legend items show the visible keys, and a click changes nothing.",
    ],
  },
  "checkbox-group": {
    liveDemo: true,
    summary:
      "Use Checkbox Group to let someone choose any number of options. The group collects the checked values and can disable its checkboxes together.",
  },
  collapsible: {
    liveDemo: true,
    summary:
      "Use Collapsible to reveal details beneath a single trigger. The trigger tracks whether its content is open.",
  },
  combobox: {
    liveDemo: true,
    summary:
      "Use Combobox when someone needs to type to find an option. It opens a list beside the input and lets the person choose a match with the keyboard.",
  },
  "context-menu": {
    liveDemo: true,
    summary:
      "Use Context Menu to offer actions for a specific item, such as renaming a file. It opens at the point where the person requests the menu.",
  },
  dialog: {
    liveDemo: true,
    summary:
      "Use Dialog to give a task its own space, such as editing settings. It moves focus into the dialog and returns focus when it closes.",
  },
  drawer: {
    liveDemo: true,
    summary:
      "Use Drawer to show a panel along the edge of the screen. It manages opening, closing, and focus while the panel is active.",
  },
  dropzone: {
    liveDemo: true,
    summary:
      "Use Dropzone to collect files by dropping them onto a page or opening a file picker. It checks the files against the limits you set.",
  },
  fieldset: {
    liveDemo: true,
    summary:
      "Use Fieldset when several inputs answer the same question, such as a shipping address. A legend gives the group a name.",
  },
  input: {
    liveDemo: true,
    summary:
      "Use Input to collect a short text value such as an email address. It uses a native input and can share its state with a Field.",
  },
  "input-otp": {
    liveDemo: true,
    summary:
      "Use Input OTP to enter a short code across visible slots. One input receives typing and paste so the slots represent a single value.",
  },
  popover: {
    liveDemo: true,
    summary:
      "Use Popover to show a small panel next to a trigger, such as filters. It positions the panel and handles dismissal when someone presses Escape or clicks outside.",
  },
  "preview-card": {
    liveDemo: true,
    summary:
      "Use Preview Card to show a short preview when someone hovers over or focuses a link. It opens near the trigger and closes when the person moves away.",
    parts: {
      trigger: {
        props: {
          openDelay: "Overrides the root open delay for this trigger.",
          closeDelay: "Overrides the root close delay for this trigger.",
        },
      },
    },
  },
  progress: {
    liveDemo: true,
    summary:
      "Use Progress to show how much of a task has finished. It updates the indicator as the value changes and supports tasks with an unknown total.",
  },
  radio: {
    liveDemo: true,
    summary:
      "Use Radio inside a Radio Group to present one option. Its indicator shows when that option is selected.",
  },
  "radio-group": {
    liveDemo: true,
    summary:
      "Use Radio Group when someone can pick one option from a visible list. The arrow keys move between choices.",
  },
  "scroll-area": {
    liveDemo: true,
    summary:
      "Use Scroll Area when a region needs to scroll within a fixed space. The scrollbar and thumb follow the position of the content.",
  },
  select: {
    liveDemo: true,
    summary:
      "Use Select to pick one option from a popup list. It handles opening the list, moving between options with the keyboard, and submitting the chosen value when the control has a name.",
  },
  sidebar: {
    liveDemo: true,
    summary:
      "Use Sidebar for navigation that stays beside the main content. Its trigger can expand or collapse the panel.",
  },
  slider: {
    liveDemo: true,
    summary:
      "Use Slider to choose a value in a range, such as a volume level. Move the thumb with the pointer or arrow keys.",
  },
  switch: {
    liveDemo: true,
    summary:
      "Use Switch to turn a setting on or off. Its thumb and accessible state follow the current value.",
  },
  tabs: {
    liveDemo: true,
    summary:
      "Use Tabs to show one panel at a time in the same space. Each tab names a panel, and the arrow keys move between tabs.",
  },
  toast: {
    liveDemo: true,
    summary:
      "Use Toast to report a result without interrupting the current task. It shows the message for a limited time and can offer a way to dismiss it.",
  },
  toggle: {
    liveDemo: true,
    summary:
      "Use Toggle for a button with a pressed state, such as Bold in a toolbar. Activating the button flips that state.",
  },
  "toggle-group": {
    liveDemo: true,
    summary:
      "Use Toggle Group to arrange related toggle buttons in a toolbar. The group manages which buttons are pressed and supports arrow-key navigation.",
  },
  tooltip: {
    liveDemo: true,
    summary:
      "Use Tooltip to add a short hint to a control. It appears on hover or keyboard focus and closes when the person moves away or presses Escape.",
  },
  button: {
    liveDemo: true,
    summary:
      "Use Button to run an action or submit a form. It behaves like a native button and can keep a disabled button in the tab order when you need to explain why it is disabled.",
    behaviorNotes: [
      "Render a native button with an explicit type. Ordinary enabled and disabled buttons rely on HTML without a Button controller.",
      "Opt into Runtime with focusableWhenDisabled when a disabled button must retain focus, then synchronize later disabled changes through setDisabled.",
      "Styled Buttons rendered as anchors remain links and do not use Button Runtime.",
    ],
    parts: {
      root: {
        description:
          "The native button. It owns a Runtime instance only when focusableWhenDisabled opts into mutable focusable-disabled behavior.",
        props: {
          disabled:
            "Disables the button natively unless focusableWhenDisabled keeps it focusable through Runtime.",
          focusableWhenDisabled:
            "Opts the native button into Runtime so disabled state can suppress activation without removing focusability.",
          type: "Sets the native button type; adapters default an omitted value to button.",
        },
        dataAttributes: {
          "data-sw-button": "Runtime discovery hook for an opted-in native button.",
          "data-focusable-when-disabled":
            "Opts the native button into focusable-disabled Runtime behavior.",
          "data-disabled": "Present while an opted-in button is disabled through Runtime.",
        },
      },
    },
    setters: {
      setDisabled:
        "Updates the opted-in button between enabled and focusable-disabled state without replacing it.",
    },
  },
  form: {
    liveDemo: true,
    summary:
      "Use Form to validate inputs before submitting them. It runs native constraints and your own validators, then lets you choose when to show errors.",
    behaviorNotes: [
      "Validation timing and error visibility are separate policies: a field can be validated before its errors are revealed.",
      "Policies set on Form apply to every nested Field unless that Field supplies its own timing attributes.",
      "After a submission attempt, revalidationTiming replaces validationTiming for every Field; the policies are not additive.",
      'When `validate()` shows errors on a Field, through `reveal: true` or `errorVisibility="manual"`, revalidationTiming replaces validationTiming for that Field. `resetValidation()` and native form reset restore validationTiming.',
      "Submitting the form validates every registered Field, regardless of validationTiming. A submit button with `formnovalidate` skips validation and stops a pending async submit: `onSubmit` runs, or native submission continues when no `onSubmit` is set. A `novalidate` attribute on the form only turns off native browser messages, so Runtime validation still runs.",
    ],
    sections: [
      {
        title: "Validation policy values",
        content:
          '`validationTiming`, `revalidationTiming`, and `errorVisibility` accept semantic `change`, `blur`, `submit`, or `manual` causes. `change` means each accepted value revision for native and Runtime controls. Before submission, only `validationTiming` is active; after a submission attempt, `revalidationTiming` replaces it. The defaults are `validationTiming="submit"`, `revalidationTiming="change"`, and `errorVisibility="submit"`.',
      },
    ],
    parts: {
      root: {
        props: {
          "data-error-visibility":
            "Low-level errorVisibility form for semantic change, blur, submit, or manual validation; defaults to submit.",
          "data-revalidation-timing":
            "Low-level revalidationTiming form that replaces validationTiming after a submission attempt; defaults to change.",
          "data-validation-timing":
            "Low-level validationTiming form for semantic change, blur, submit, or manual validation before submission; defaults to submit.",
          errorVisibility:
            "Selects whether semantic change, blur, submit, or manual validation reveals errors; defaults to submit.",
          revalidationTiming:
            "After a Form submission attempt, replaces validationTiming with semantic change, blur, submit, or manual validation; defaults to change.",
          validationTiming:
            "Selects semantic change, blur, submit, or manual validation before a Form submission attempt; defaults to submit.",
        },
      },
    },
  },
  field: {
    liveDemo: true,
    summary:
      "Use Field to give an input a label, a description, and a place to show errors. It connects those parts to the control and tracks when to validate it.",
    behaviorNotes: [
      "Field timing props override the owning Form for one field. Omit them when the Form-wide policy should apply.",
    ],
    sections: [
      {
        title: "Validation policy values",
        content:
          "The timing props accept semantic `change`, `blur`, `submit`, or `manual` causes. Field values override the owning Form; otherwise they inherit its submit/change/submit defaults and post-submit replacement policy.",
      },
    ],
    parts: {
      root: {
        props: {
          "data-error-visibility":
            "Low-level errorVisibility form for semantic change, blur, submit, or manual validation; overrides the owning Form for this Field.",
          "data-revalidation-timing":
            "Low-level revalidationTiming form that replaces validationTiming after a submission attempt; overrides the owning Form for this Field.",
          "data-validation-timing":
            "Low-level validationTiming form for semantic change, blur, submit, or manual validation before submission; overrides the owning Form for this Field.",
          errorVisibility:
            "Selects whether semantic change, blur, submit, or manual validation reveals this Field's errors; inherits the owning Form policy when omitted.",
          revalidationTiming:
            "After an owning Form submission attempt, replaces validationTiming with semantic change, blur, submit, or manual validation; inherits the owning Form policy when omitted.",
          validationTiming:
            "Selects semantic change, blur, submit, or manual validation before an owning Form submission attempt; inherits the owning Form policy when omitted.",
        },
      },
    },
  },
  "color-picker": {
    liveDemo: true,
    summary:
      "Use Color Picker to choose a color from an area, enter a value, or pick a preset. Each control updates the same color.",
    behaviorNotes: [
      "Runtime owns parsing, immutable color values, editing drafts, pointer and keyboard interactions, accessibility reflection, and form synchronization.",
      "Value changes are cancellable before commit; committed-value and format events run after the accepted state is reflected.",
      "FormatSelect is the native progressive-enhancement path. FormatControl wraps one Runtime-backed Select without making Select a required Color Picker Runtime dependency.",
      "Programmatic updates, controlled framework props, refresh, and form reset synchronize native and composite format controls without duplicate format or Select value events.",
    ],
    usageGuidelines: [
      {
        title: "Compose only the controls your picker needs.",
        description:
          "Area, channel, text-entry, format, swatch, clear, and EyeDropper parts share one Root state model and can be arranged for the product workflow.",
      },
      {
        title: "Use HiddenInput for native forms.",
        description:
          "It is the sole submitting control and carries the accepted canonical color string, name, form association, and required state.",
      },
      {
        title: "Choose one format-control path.",
        description:
          "Use FormatSelect for native progressive enhancement or place one Select Root inside FormatControl for a composite popup. Both edit the same hex, rgb, hsl, or hsb format state.",
      },
      {
        title: "Start with the styled Color Picker for product UI.",
        description:
          "The related styled component composes Popover, Select, and Native Select around this Primitive contract; use the Primitive parts when you need custom anatomy.",
      },
    ],
    sections: [
      {
        title: "Format Controls",
        content:
          'FormatSelect is a native `<select>` and remains useful before JavaScript initializes. FormatControl is the discovery wrapper for one composite Select Root; Select continues to own popup, focus, keyboard, and item behavior. Do not render both paths for the same user-facing control.\n\n::example{id="composite-format-control"}\n\nUse the native path when browser-native interaction and progressive enhancement are the priority.\n\n::example{id="native-format-select"}',
      },
      {
        title: "State, Events, and Commands",
        content:
          "The `value` and `format` state models are reflected across every owned part. Listen for cancellable `starwind:value-change`, committed `starwind:value-committed`, and post-commit `starwind:format-change` events on Root. Use the controller setters for application state; `setValue` and `setFormat` accept `{ emit: false }` for silent synchronization. For a composite control, Color Picker internally sends `starwind:set-value`, `starwind:set-disabled`, and `starwind:set-readonly` commands to the nested Select. A canceled Select value change is ignored, and its nested value event does not escape as a Color Picker value event.",
      },
      {
        title: "Forms and Reset",
        content:
          "HiddenInput is the sole submitted color field. Keep `name`, `form`, and `required` on Color Picker Root rather than either format control; Runtime removes form ownership from the composite Select. Native form reset restores the initial value and format, clears drafts, and silently reconciles both native and composite controls.",
      },
      {
        title: "Styling Color Thumbs",
        content:
          "Runtime writes `--sw-color-picker-area-thumb-color` on AreaThumb and `--sw-color-picker-channel-thumb-color` on ChannelSliderThumb. The area value is opaque, ordinary channel thumbs use the accepted color, alpha preserves transparency, and empty values clear both variables. Paint an inner layer from these variables so the thumb remains visible at track boundaries without changing its position or interaction geometry.",
      },
      {
        title: "Accessibility",
        content:
          "Area and channel controls expose native range inputs for keyboard operation. Swatches are native buttons with selected state reflected through `aria-pressed`. Give FormatSelect an accessible label; for FormatControl, label the nested Select Trigger and let Select own combobox and listbox semantics. Translate the announced English text with `emptyLabel`, `areaRoleDescriptionLabel`, and the channel name options such as `hueLabel` and `alphaLabel`. Set `locale` to format the numbers. For full control, use `getAriaValueText`, `getAreaRoleDescription`, and `getColorDescription`.",
      },
    ],
    authoredExamples: colorPickerPrimitiveDocsAuthoredExamples,
    frameworkNotes: {
      astro: [
        "Use Root's render projection when non-default initial state must be reflected coherently across descendant area, channel, swatch, and hidden-input parts before hydration.",
      ],
      react: [
        "Value and format can be controlled; adapters synchronize them through non-emitting Runtime setters while preserving cancellable Runtime change details.",
      ],
      "raw-html": [
        "Render the documented data-sw-* anatomy, then initialize one createColorPicker controller from the root element. Initialize a nested Select controller as well when using FormatControl.",
      ],
    },
    parts: {
      root: {
        description:
          "Owns the Color Picker Runtime controller and shared value, format, interaction, locale, and form options.",
      },
      label: { description: "Labels the color picker." },
      control: { description: "Groups the visible picker controls." },
      valueInput: { description: "Accepts and validates a complete color string draft." },
      valueSwatch: { description: "Displays the currently accepted color." },
      valueText: { description: "Displays the currently accepted color as text." },
      area: {
        description: "Coordinates two color channels across horizontal and vertical axes.",
        props: {
          xChannel: "Selects the channel controlled by the horizontal axis.",
          yChannel: "Selects the channel controlled by the vertical axis.",
        },
      },
      areaBackground: { description: "Paints the two-dimensional color-area background." },
      areaThumb: { description: "Shows the accepted position in the color area." },
      areaInput: {
        description: "Provides a native range input for one color-area axis.",
        props: { axis: "Selects the controlled area axis.", step: "Sets the range step." },
      },
      channelSlider: {
        description: "Coordinates one color channel along a horizontal or vertical track.",
        props: {
          channel: "Selects the controlled color channel.",
          orientation: "Sets the slider orientation.",
        },
      },
      channelSliderTrack: { description: "Paints the selected channel's range." },
      channelSliderThumb: { description: "Shows the accepted channel position." },
      channelSliderInput: {
        description: "Provides the native range input for a channel slider.",
        props: { step: "Sets the range step." },
      },
      channelInput: {
        description: "Accepts and validates a numeric channel draft.",
        props: { channel: "Selects the edited color channel." },
      },
      formatSelect: {
        description:
          "The progressively enhanced native select for hex, rgb, hsl, and hsb editing formats.",
        dataAttributes: {
          "data-sw-color-picker-format-select":
            "Runtime discovery hook for the native format control.",
        },
      },
      formatControl: {
        description:
          "Wraps one Runtime-backed Select Root as the composite format control without reimplementing Select behavior.",
        dataAttributes: {
          "data-sw-color-picker-format-control":
            "Runtime discovery hook for the composite format-control wrapper.",
          "data-format": "The accepted hex, rgb, hsl, or hsb editing format.",
          "data-disabled": "Present when Color Picker disables the composite Select.",
          "data-readonly": "Present when Color Picker makes the composite Select read-only.",
        },
      },
      transparencyGrid: {
        description: "Provides a checkerboard surface beneath translucent colors.",
      },
      swatchGroup: { description: "Groups preset color swatches." },
      swatch: {
        description: "Selects a preset color with native button semantics.",
        props: {
          swatchValue: "Sets the preset color.",
          swatchDisabled: "Disables this swatch.",
        },
      },
      eyeDropperTrigger: {
        description: "Opens the platform EyeDropper when that capability is available.",
      },
      clear: { description: "Clears the value when empty values are allowed." },
      hiddenInput: { description: "The sole hidden native input used for form submission." },
    },
    props: {
      value: "Controls the accepted color value.",
      defaultValue: "Sets the initial uncontrolled color value.",
      format: "Controls the color string format.",
      alpha: "Enables alpha-channel editing.",
      allowEmpty: "Allows the accepted value to be null.",
      disabled: "Disables every interactive picker part.",
      readOnly: "Prevents edits while preserving focus and value inspection.",
      name: "Sets the submitted form field name.",
      form: "Associates the hidden input with an external form.",
      required: "Marks the hidden form input as required.",
      locale: "Sets the locale used for accessible color descriptions.",
      dir: "Sets left-to-right or right-to-left direction explicitly.",
      getAriaValueText: "Customizes accessible range value text.",
      getAreaRoleDescription: "Customizes the color-area role description.",
      getColorDescription: "Customizes the accessible description of a color.",
      emptyLabel:
        'Sets the text for an empty value in server-rendered markup. Defaults to "Empty".',
      areaRoleDescriptionLabel:
        'Sets the role description of the color area. Defaults to "2D Slider".',
      hueLabel: 'Sets the name announced for the hue channel. Defaults to "Hue".',
      saturationLabel:
        'Sets the name announced for the saturation channel. Defaults to "Saturation".',
      brightnessLabel:
        'Sets the name announced for the brightness channel. Defaults to "Brightness".',
      lightnessLabel: 'Sets the name announced for the lightness channel. Defaults to "Lightness".',
      redLabel: 'Sets the name announced for the red channel. Defaults to "Red".',
      greenLabel: 'Sets the name announced for the green channel. Defaults to "Green".',
      blueLabel: 'Sets the name announced for the blue channel. Defaults to "Blue".',
      alphaLabel: 'Sets the name announced for the alpha channel. Defaults to "Alpha".',
      onValueChange: "Receives cancellable continuous value-change details before commit.",
      onValueCommitted: "Receives the accepted value when an interaction commits.",
      onFormatChange: "Receives the accepted format after it changes.",
    },
    stateModels: {
      value: "The accepted immutable color value, or null when empty values are allowed.",
      format: "The accepted color string format used by editable and display parts.",
    },
    events: {
      valueChange: "Cancelable continuous change emitted before a proposed value commits.",
      valueCommitted: "Emitted after an accepted interaction value commits.",
      formatChange: "Emitted after the accepted string format changes.",
    },
    setters: {
      setValue: "Synchronizes the accepted value and can suppress event emission.",
      setFormat: "Synchronizes the accepted format and can suppress event emission.",
      setDisabled: "Updates disabled state across every interactive part.",
      setReadOnly: "Updates readonly state across editable parts.",
      setName: "Updates the hidden input's form field name.",
      setOptions:
        "Refreshes mutable locale, label, direction, accessibility, alpha, empty, and form options.",
    },
  },
  checkbox: {
    liveDemo: true,
    summary:
      "Use Checkbox to let someone opt in or out of a choice. It shows the checked state and can show a mixed state for a group of choices.",
    behaviorNotes: [
      "The Runtime owns checked and indeterminate state after hydration.",
      "Checkbox can consume Checkbox Group context for disabled state and submitted values.",
    ],
    parts: {
      root: {
        description:
          "The focusable checkbox control. It owns the Runtime instance and carries ARIA, checked, indeterminate, disabled, and form option state.",
        props: {
          checked: "Controls the checked state when a framework adapter owns it.",
          defaultChecked: "Sets the initial uncontrolled checked state.",
          disabled: "Prevents interaction and marks the control disabled.",
          form: "Associates the hidden native input with an external form.",
          id: "Sets the hidden native input id.",
          indeterminate: "Sets the mixed visual state independently from checked state.",
          name: "Sets the submitted form field name.",
          nativeButton: "Renders the root as a native button instead of a span.",
          onCheckedChange: "Receives checked-change details before state commits.",
          readOnly: "Marks the checkbox readonly for assistive technology.",
          required: "Marks the form control as required.",
          uncheckedValue: "Value submitted by the runtime-created unchecked input.",
          value: "Value submitted by the checked input.",
        },
        dataAttributes: {
          "data-sw-checkbox": "Runtime discovery hook for the checkbox root.",
          "data-checked": "Present when the checkbox is checked.",
          "data-default-checked": "Initial uncontrolled checked state.",
          "data-disabled": "Present when the checkbox is disabled.",
          "data-indeterminate": "Present when the checkbox is in the mixed state.",
          "data-unchecked": "Present when the checkbox is unchecked.",
        },
      },
      indicator: {
        description: "The visual indicator rendered inside the root for checked or mixed state.",
        props: {
          keepMounted: "Keeps the indicator element mounted when unchecked.",
        },
        dataAttributes: {
          "data-sw-checkbox-indicator": "Runtime discovery hook for the indicator part.",
          "data-keep-mounted": "Marks that the indicator should stay mounted when unchecked.",
          "data-unchecked": "Present while the checkbox is unchecked.",
        },
      },
      input: {
        description:
          "The hidden native checkbox input synchronized by the Runtime for form submission.",
        dataAttributes: {
          "data-sw-checkbox-input": "Runtime discovery hook for the hidden checked input.",
        },
      },
      uncheckedInput: {
        description:
          "The hidden unchecked input created or synchronized by the Runtime when unchecked values are needed.",
        dataAttributes: {
          "data-sw-checkbox-unchecked-input":
            "Runtime discovery hook for the hidden unchecked input.",
        },
      },
    },
  },
  menu: {
    liveDemo: true,
    summary:
      "Use Menu to offer a short list of actions from a button. It opens a popup and lets the person move between items with the keyboard.",
    sections: [
      {
        title: "Menu Behavior",
        content:
          "Menu uses a trigger, popup, and item parts to coordinate open state, keyboard navigation, floating placement, and item activation from one Runtime-owned root.",
      },
    ],
  },
  "navigation-menu": {
    liveDemo: true,
    summary:
      "Use Navigation Menu for top-level links and panels, such as the sections of a product site. Each trigger opens its panel in a shared space.",
    behaviorNotes: [
      "Use explicit item values when controlling state, using defaultValue, or writing stable tests.",
      "The Runtime moves active content into one shared viewport and reflects activation direction for transitions.",
      "Navigation Menu roots nested inside content panels are intentionally not initialized; use static links or lists for second-level panels.",
    ],
    usageGuidelines: [
      {
        title: "Use Navigation Menu for top-level site or product navigation.",
        description:
          "Use it when a row or column of triggers reveals rich panels that share one viewport.",
      },
      {
        title: "Use Menu or Popover for isolated actions.",
        description:
          "Navigation Menu is value-driven and viewport-driven, so it is heavier than a single contextual popup.",
      },
    ],
    sections: [
      {
        title: "Shared Viewport",
        content:
          "Content panels are authored inside items, then moved into the shared viewport while active so the popup can animate size and direction consistently.",
      },
    ],
    parts: {
      root: {
        description:
          "The navigation landmark that owns the active value, orientation, hover timing, dismissal options, and Runtime instance.",
        props: {
          value: "Controls the active item value when a framework adapter owns state.",
          defaultValue: "Sets the initial uncontrolled active item value.",
          openDelay: "Sets the default hover-open delay in milliseconds.",
          closeDelay: "Sets the default hover-close delay in milliseconds.",
          orientation: "Sets horizontal or vertical trigger keyboard movement.",
        },
        dataAttributes: {
          "data-sw-nav-menu": "Runtime discovery hook for the Navigation Menu root.",
          "data-default-value": "Initial uncontrolled active item value.",
          "data-state": "Reflects whether any item is open.",
        },
      },
      trigger: {
        description:
          "The button or asChild control that opens, closes, and keyboard-targets a content panel.",
        props: {
          asChild: "Merges trigger behavior into the slotted child control.",
          disabled: "Prevents trigger interaction and removes it from roving trigger movement.",
          openDelay: "Overrides root hover-open timing for this trigger.",
          closeDelay: "Overrides root hover-close timing for this trigger.",
        },
        dataAttributes: {
          "data-sw-nav-menu-trigger": "Runtime discovery hook for the trigger part.",
          "data-state": "Reflects whether this trigger's item is open.",
        },
      },
      content: {
        description:
          "The authored item panel. The Runtime moves the active content into the shared viewport.",
        dataAttributes: {
          "data-sw-nav-menu-content": "Runtime discovery hook for the content part.",
          "data-state": "Reflects whether this content panel is active.",
        },
      },
      link: {
        description:
          "A navigation link inside content. Links close the active menu by default and can mark current-page state.",
        props: {
          active: "Marks the link as active and sets aria-current.",
          closeOnClick: "Controls whether clicking the link closes the menu.",
        },
        dataAttributes: {
          "data-sw-nav-menu-link": "Runtime discovery hook for the link part.",
          "data-active": "Present when the link is active.",
          "data-close-on-click": "Set to false to keep the menu open after link activation.",
        },
      },
      positioner: {
        description: "The floating positioning part for the shared popup.",
        props: {
          side: "Sets the preferred side for the popup.",
          align: "Sets popup alignment relative to the active trigger.",
          sideOffset: "Sets the distance between the popup and trigger.",
          avoidCollisions: "Allows the popup to shift or flip to remain visible.",
        },
        dataAttributes: {
          "data-sw-nav-menu-positioner": "Runtime discovery hook for the positioner part.",
          "data-side": "Reflects the resolved floating side.",
          "data-align": "Reflects the resolved floating alignment.",
        },
      },
      viewport: {
        description:
          "The shared visible container that receives active item content and carries measured size state.",
        dataAttributes: {
          "data-sw-nav-menu-viewport": "Runtime discovery hook for the viewport part.",
          "data-state": "Reflects whether any content is visible.",
        },
      },
    },
  },
};
