import React, { useState, useEffect, useMemo, useCallback } from "react";
import { DropDownMenu } from "@components/ui";
import {
  getPersistentHomeOptions,
  getMetaCentrumHomeOptions,
} from "../utils/gatherFormData";
import {
  Switch,
  Alert,
  Label,
  Badge,
  Code,
  P,
  Link,
  H4,
  Input,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@e-infra/design-system";
import {
  AlertTriangle,
  HardDrive,
  Cloud,
  Server,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@utils";
import SectionContainer from "../components/SectionContainer";
import GenericFieldBlock from "../components/GenericFieldBlock";
import type { SpawnOptions } from "@src-types/spawnOptions";
import type { GenericField } from "@src-types/spawnOptions";

// ==============================================================================
// Type Definitions
// ==============================================================================

type FormState = Record<string, unknown>;
type FormUpdater = (prev: FormState) => FormState;

interface StorageFormData extends FormState {
  home?: string;
  s3check?: string;
  s3name?: string;
  s3url?: string;
  s3bucket?: string;
  s3accesskey?: string;
  s3secretkey?: string;
}

interface StorageDefaultFormData {
  persistentHome?: {
    type?: string;
    eraseIfExists?: boolean;
    selectedHome?: { value?: string; text?: string } | null;
  };
  projectDirectories?: boolean;
  metaCentrumHome?: {
    enabled?: boolean;
    selectedHome?: { value?: string; text?: string } | null;
    mountToStorage?: boolean;
  };
  s3Storage?: {
    enabled?: boolean;
    existings3?: { value?: string } | null;
    s3url?: string | null;
    s3bucket?: string | null;
    s3accesskey?: string | null;
    s3secretkey?: string | null;
    s3selection?: string;
    s3existing?: string;
  };
}

interface StorageSelectionSectionProps {
  defaultFormData?: StorageDefaultFormData;
  /** The `storage` slice of the resolved spawn options. */
  storage: SpawnOptions["storage"];
  /** Generic fields rendered inside the storage section (incl. delete-home). */
  fields: GenericField[];
  /** Generic-field values and change handler. */
  fieldValues: Record<string, string | boolean>;
  onFieldChange: (name: string, value: string | boolean) => void;
  formData: StorageFormData;
  onPersistentHomeChange: (updater: FormUpdater) => void;
  onMetaCentrumChange: (updater: FormUpdater) => void;
  onS3Change: (updater: FormUpdater) => void;
  onS3Check: (checked: boolean) => void;
  checkedS3Storage: boolean;
  setCheckedS3Storage: (checked: boolean) => void;
  s3values: Record<string, string>;
  pushAlert: (message: string, variant?: "success" | "error" | "info") => void;
}

declare const appConfig: { userName?: string };

// ==============================================================================
// Constants
// ==============================================================================

const PERSISTENT_HOME_OPTIONS = [
  {
    value: "new",
    label: "New",
    description: "Create a new persistent home directory",
  },
  {
    value: "existing",
    label: "Existing",
    description: "Use an existing persistent home",
  },
];
const S3_OPTIONS = [
  {
    value: "existing",
    label: "Previously Mounted Buckets",
    description: "Mount an existing S3 bucket",
  },
  {
    value: "new",
    label: "Mount New Bucket",
    description: "Configure a new S3 bucket",
  },
];

// ==============================================================================
// Main Component
// ==============================================================================

export default function StorageSelectionSection({
  defaultFormData,
  storage,
  fields,
  fieldValues,
  onFieldChange,
  formData,
  onPersistentHomeChange,
  onMetaCentrumChange,
  onS3Change,
  onS3Check,
  checkedS3Storage,
  setCheckedS3Storage,
  s3values,
}: StorageSelectionSectionProps): React.ReactElement {
  // State management
  const [phSelectionType, setPhSelectionType] = useState<"new" | "existing">(
    "new",
  );
  const [checkedErased, setCheckErased] = useState(false);
  const [checkedDirectories, setCheckedDirectories] = useState(false);
  const [checkedStorage, setCheckedStorage] = useState(false);
  const [checkedMount, setCheckedMount] = useState(false);
  const [s3SelectionType, setS3SelectionType] = useState<"existing" | "new">(
    "existing",
  );
  const [showAccessKey, setShowAccessKey] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);

  const [defaultOptionPhname, setDefaultOptionPhname] = useState<
    [string, string] | undefined
  >(undefined);
  const [defaultOptionS3name, setDefaultOptionS3name] = useState<
    [string, string] | undefined
  >(undefined);
  const [defaultHome, setDefaultHome] = useState<[string, string] | undefined>(
    undefined,
  );

  const [s3UrlValue, setS3UrlValue] = useState<string>(
    storage.s3.default_endpoint,
  );
  const [s3BucketValue, setS3BucketValue] = useState<string>("");
  const [s3AccessKeyValue, setS3AccessKeyValue] = useState<string>("");
  const [s3SecretKeyValue, setS3SecretKeyValue] = useState<string>("");

  // Memoized options
  const storageOptions = useMemo(
    () => getMetaCentrumHomeOptions(),
    [],
  ) as Record<string, string>;

  const persistentHomes = useMemo(getPersistentHomeOptions, []);
  const hasPersistentHomes = persistentHomes.length > 0;
  const persistentHomeOptions = useMemo(
    () => Object.fromEntries(persistentHomes.map((home) => [home, home])),
    [persistentHomes],
  );

  // Initialize from default form data
  useEffect(() => {
    if (!defaultFormData) return;

    // Persistent Home initialization
    if (defaultFormData.persistentHome) {
      const selectionType =
        defaultFormData.persistentHome.type === "existing" && hasPersistentHomes
          ? "existing"
          : "new";
      setPhSelectionType(selectionType);

      if (defaultFormData.persistentHome.eraseIfExists) {
        setCheckErased(true);
        onPersistentHomeChange((prev) => ({
          ...prev,
          phCheck: true,
        }));
      }

      const phname = defaultFormData.persistentHome.selectedHome?.value;
      if (phname && persistentHomes.includes(phname)) {
        setDefaultOptionPhname([phname, phname]);
        onPersistentHomeChange((prev) => ({
          ...prev,
          phname: phname,
        }));
      }
    }

    // Project directories
    if (defaultFormData.projectDirectories) {
      setCheckedDirectories(true);
      onMetaCentrumChange((prev) => ({
        ...prev,
        projectCheck: "yes",
      }));
    }

    // MetaCentrum Home
    if (defaultFormData.metaCentrumHome?.enabled) {
      setCheckedStorage(true);
      onMetaCentrumChange((prev) => ({
        ...prev,
        storageCheck: "yes",
      }));

      const selectedHome = defaultFormData.metaCentrumHome.selectedHome?.value;
      if (selectedHome) {
        setDefaultHome([selectedHome, selectedHome]);
        onMetaCentrumChange((prev) => ({
          ...prev,
          home: selectedHome,
        }));
      }

      if (defaultFormData.metaCentrumHome.mountToStorage) {
        setCheckedMount(true);
        onMetaCentrumChange((prev) => ({
          ...prev,
          locationStorageCheck: "yes",
        }));
      }
    }

    // S3 Storage initialization
    if (defaultFormData.s3Storage) {
      const s3Storage = defaultFormData.s3Storage;
      const enabled = s3Storage.enabled ?? false;

      if (
        enabled ||
        s3Storage.s3url ||
        s3Storage.existings3?.value ||
        s3Storage.s3existing
      ) {
        setCheckedS3Storage(true);
        onS3Check(true);

        if (
          s3Storage.s3selection === "new" ||
          s3Storage.s3url ||
          s3Storage.s3bucket
        ) {
          // New S3 connection - populate form fields
          setS3SelectionType("new");

          if (s3Storage.s3url) {
            setS3UrlValue(s3Storage.s3url);
            onS3Change((prev) => ({
              ...prev,
              s3url: s3Storage.s3url,
            }));
          }

          if (s3Storage.s3bucket) {
            setS3BucketValue(s3Storage.s3bucket);
            onS3Change((prev) => ({
              ...prev,
              s3bucket: s3Storage.s3bucket,
            }));
          }

          if (s3Storage.s3accesskey) {
            setS3AccessKeyValue(s3Storage.s3accesskey);
            onS3Change((prev) => ({
              ...prev,
              s3accesskey: s3Storage.s3accesskey,
            }));
          }

          if (s3Storage.s3secretkey) {
            setS3SecretKeyValue(s3Storage.s3secretkey);
            onS3Change((prev) => ({
              ...prev,
              s3secretkey: s3Storage.s3secretkey,
            }));
          }
        } else {
          setS3SelectionType("existing");
          const existingBucket =
            s3Storage.s3existing || s3Storage.existings3?.value;
          if (existingBucket) {
            setDefaultOptionS3name([existingBucket, existingBucket]);
            onS3Change((prev) => ({
              ...prev,
              s3name: existingBucket,
            }));
          }
        }
      }
    }
  }, []);

  // Sync Persistent Home selection to formData
  useEffect(() => {
    onPersistentHomeChange((prev) => ({
      ...prev,
      phselection: phSelectionType,
    }));
  }, [phSelectionType]);

  // Sync S3 selection type to formData
  useEffect(() => {
    onS3Change((prev) => ({
      ...prev,
      s3selection: s3SelectionType,
    }));
  }, [s3SelectionType]);

  useEffect(() => {
    if (s3SelectionType === "new" && !formData.s3url) {
      onS3Change((prev) => ({
        ...prev,
        s3url: storage.s3.default_endpoint,
      }));
    }
  }, [s3SelectionType]);

  useEffect(() => {
    if (checkedStorage && !formData.home) {
      const firstKey = Object.keys(storageOptions)[0];
      if (firstKey) {
        setDefaultHome([firstKey, firstKey]);
        onMetaCentrumChange((prev) => ({
          ...prev,
          home: firstKey,
        }));
      }
    }
  }, [checkedStorage]);

  // ==============================================================================
  // Event Handlers
  // ==============================================================================

  const handleStorage = useCallback(
    (storage: string) => {
      setDefaultHome([storage, storage]);
      onMetaCentrumChange((prev) => ({
        ...prev,
        home: storage,
      }));
    },
    [onMetaCentrumChange],
  );

  const handlePersistentHome = useCallback(
    (val: string) => {
      setDefaultOptionPhname([val, val]);
      onPersistentHomeChange((prev) => ({
        ...prev,
        phname: val,
      }));
    },
    [onPersistentHomeChange],
  );

  const handleStorageCheck = useCallback(
    (checked: boolean) => {
      onMetaCentrumChange((prev) => {
        const updatedFormData = { ...prev };
        if (checked) {
          updatedFormData.storageCheck = "yes";
        } else {
          delete updatedFormData.storageCheck;
        }
        return updatedFormData;
      });
      setCheckedStorage(checked);
    },
    [onMetaCentrumChange],
  );

  const handleCheckboxDirectories = useCallback(
    (checked: boolean) => {
      onMetaCentrumChange((prev) => {
        const updatedFormData = { ...prev };
        if (checked) {
          updatedFormData.projectCheck = "yes";
        } else {
          delete updatedFormData.projectCheck;
        }
        return updatedFormData;
      });
      setCheckedDirectories(checked);
    },
    [onMetaCentrumChange],
  );

  const handleErase = useCallback(
    (checked: boolean) => {
      setCheckErased(checked);
      onPersistentHomeChange((prev) => {
        const updatedFormData = { ...prev };
        if (checked) {
          updatedFormData.phCheck = "yes";
        } else {
          delete updatedFormData.phCheck;
        }
        return updatedFormData;
      });
    },
    [onPersistentHomeChange],
  );

  const handleLocationStorageCheck = useCallback(
    (checked: boolean) => {
      onMetaCentrumChange((prev) => {
        const updatedFormData = { ...prev };
        if (checked) {
          updatedFormData.locationStorageCheck = "yes";
        } else {
          delete updatedFormData.locationStorageCheck;
        }
        return updatedFormData;
      });
      setCheckedMount(checked);
    },
    [onMetaCentrumChange],
  );

  const handleS3Buckets = useCallback(
    (val: string) => {
      setDefaultOptionS3name([val, val]);
      onS3Change((prev) => ({
        ...prev,
        s3name: val,
      }));
    },
    [onS3Change],
  );

  const createS3ChangeHandler = useCallback(
    (field: "s3url" | "s3bucket" | "s3accesskey" | "s3secretkey") =>
      (value: string) => {
        if (field === "s3url") {
          setS3UrlValue(value);
        } else if (field === "s3bucket") {
          setS3BucketValue(value);
        } else if (field === "s3accesskey") {
          setS3AccessKeyValue(value);
        } else if (field === "s3secretkey") {
          setS3SecretKeyValue(value);
        }

        // Update form data
        onS3Change((prev) => ({
          ...prev,
          [field]: value,
        }));
      },
    [onS3Change],
  );

  const handleS3UrlChange = useMemo(
    () => createS3ChangeHandler("s3url"),
    [createS3ChangeHandler],
  );
  const handleS3BucketChange = useMemo(
    () => createS3ChangeHandler("s3bucket"),
    [createS3ChangeHandler],
  );
  const handleS3AccessKeyChange = useMemo(
    () => createS3ChangeHandler("s3accesskey"),
    [createS3ChangeHandler],
  );
  const handleS3SecretKeyChange = useMemo(
    () => createS3ChangeHandler("s3secretkey"),
    [createS3ChangeHandler],
  );

  // ==============================================================================
  // Render
  // ==============================================================================

  const deleteHomeInCard =
    storage.delete_home.enabled &&
    storage.delete_home.layout === "persistent-home-card";
  const standaloneFields = deleteHomeInCard
    ? fields.filter((field) => field.name !== "delhome")
    : fields;

  return (
    <div className="flex flex-col gap-6">
      {/* Persistent Home Configuration — only when the instance offers it */}
      {(storage.persistent_home.enabled || deleteHomeInCard) && (
        <SectionContainer>
          <SectionContainer.Header
            icon={<HardDrive className="w-5 h-5 mt-0.5" aria-hidden="true" />}
          >
            <H4>Persistent Notebook Home</H4>
            <P className="pl-1 text-xs">
              Persistent home ensures your data persists even when the notebook
              is deleted. Mounted to{" "}
              <Code className="text-xs">/home/jovyan</Code>
            </P>
          </SectionContainer.Header>
          <SectionContainer.Content className="px-12">
            {storage.persistent_home.enabled && (
              <>
                {/* Badge Selector for New/Existing */}
                <div className="mb-4 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {PERSISTENT_HOME_OPTIONS.map((option) => {
                      if (option.value === "existing" && !hasPersistentHomes) {
                        return (
                          <Badge
                            key={option.value}
                            variant="outline"
                            role="button"
                            aria-disabled="true"
                            className="cursor-not-allowed px-4 py-2 text-sm text-muted-foreground"
                          >
                            No existing homes available
                          </Badge>
                        );
                      }
                      const isActive = phSelectionType === option.value;
                      return (
                        <Badge
                          key={option.value}
                          variant={isActive ? "default" : "outline"}
                          className={cn(
                            "cursor-pointer px-4 py-2 text-sm transition-all duration-200",
                            "bg-surface",
                            "hover:bg-primary/10 hover:border-primary",
                            isActive &&
                              "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
                          )}
                          onClick={() =>
                            setPhSelectionType(
                              option.value as "new" | "existing",
                            )
                          }
                        >
                          {option.label}
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                {/* New Home Configuration */}
                {phSelectionType === "new" && (
                  <div className="space-y-4 pl-4">
                    {/* Inline Warning with Checkbox */}
                    <div className="flex items-start gap-3">
                      <Switch
                        id="phCheckId"
                        checked={checkedErased}
                        onCheckedChange={handleErase}
                        className="scale-120 data-[state=unchecked]:bg-surface-raised dark:data-[state=unchecked]:bg-secondary"
                      />
                      <div className="flex-1">
                        <Label htmlFor="phCheckId" className="cursor-pointer">
                          Erase if home exists
                        </Label>
                      </div>
                    </div>
                    {checkedErased && (
                      <Alert variant="warning" className="mt-2">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="text-xs">
                          Warning: This will erase all existing data in your
                          persistent home directory!
                        </span>
                      </Alert>
                    )}
                  </div>
                )}
                {/* Existing Home Configuration */}
                {phSelectionType === "existing" && (
                  <div className="pl-3">
                    <DropDownMenu
                      formSelect={handlePersistentHome}
                      title="Select Persistent Home"
                      menuOptions={persistentHomeOptions}
                      defaultOption={defaultOptionPhname}
                      className="bg-surface"
                    />
                  </div>
                )}
              </>
            )}
            {deleteHomeInCard && (
              <GenericFieldBlock
                fields={fields.filter((field) => field.name === "delhome")}
                values={fieldValues}
                onChange={onFieldChange}
              />
            )}
          </SectionContainer.Content>
        </SectionContainer>
      )}
      {/* MetaCentrum Storage Configuration — only when the instance offers it */}
      {storage.metacentrum.enabled && (
        <SectionContainer
          enabled={checkedStorage}
          onToggle={handleStorageCheck}
          id="metacentrum-storage"
        >
          <SectionContainer.Header
            icon={<Server className="w-5 h-5 mt-0.5" aria-hidden="true" />}
            showToggle
          >
            <H4>MetaCentrum Storage</H4>
            <P className="pl-1 text-xs">
              Mount MetaCentrum home directory and project folders. Mounted to{" "}
              <Code>/home/meta/{appConfig.userName}</Code>
            </P>
          </SectionContainer.Header>
          <SectionContainer.Content>
            <div className="space-y-4 animate-in fade-in-0 duration-300">
              {/* Storage Selection */}
              <div>
                <DropDownMenu
                  formSelect={handleStorage}
                  title="Select MetaCentrum Storage"
                  menuOptions={storageOptions}
                  defaultOption={defaultHome}
                  className="bg-surface"
                />
              </div>

              {/* Mount Options */}
              <div className="space-y-3 pl-4">
                <div className="flex items-start gap-3">
                  <Switch
                    id="locationStorageCheckId"
                    checked={checkedMount}
                    onCheckedChange={handleLocationStorageCheck}
                    className="scale-120 data-[state=unchecked]:bg-surface-raised dark:data-[state=unchecked]:bg-secondary"
                  />
                  <Label
                    htmlFor="locationStorageCheckId"
                    className="cursor-pointer flex-wrap"
                  >
                    <span>Mount selected home directory</span>
                    <span className="basis-full">
                      Mounted to:
                      <Code className="bg-secondary dark:bg-surface basis-full">
                        /storage/{formData["home"] ?? "chosen_storage"}/home/
                        {appConfig.userName}
                      </Code>
                    </span>
                  </Label>
                </div>

                {storage.projects.enabled && (
                  <div className="flex items-start gap-3">
                    <Switch
                      id="projectCheckId"
                      checked={checkedDirectories}
                      onCheckedChange={handleCheckboxDirectories}
                      className="scale-120 data-[state=unchecked]:bg-surface-raised dark:data-[state=unchecked]:bg-secondary"
                    />
                    <div className="flex-1">
                      <Label
                        htmlFor="projectCheckId"
                        className="cursor-pointer"
                      >
                        Mount project directories
                      </Label>
                      <P>
                        Projects mount as subfolders under:{" "}
                        <Code className="bg-secondary dark:bg-surface">
                          /home/projects/brno12
                        </Code>
                      </P>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </SectionContainer.Content>
        </SectionContainer>
      )}

      {/* S3 Storage Configuration — only when the instance offers it */}
      {storage.s3.enabled && (
        <SectionContainer
          enabled={checkedS3Storage}
          onToggle={onS3Check}
          id="s3-storage"
        >
          <SectionContainer.Header
            icon={<Cloud className="w-5 h-5 mt-0.5" aria-hidden="true" />}
            showToggle
          >
            <H4>S3 Object Storage</H4>
            <P className="pl-1 text-xs">
              Mounts S3-compatible object storage to: <Code>/storage/s3</Code>
            </P>
          </SectionContainer.Header>
          <SectionContainer.Content>
            <div className="space-y-4">
              <P className="mb-2">
                Pick a bucket you&apos;ve already mounted, or connect a new one
                below.
              </P>
              {/* S3 Type Selection */}
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {S3_OPTIONS.map((option) => {
                    const isActive = s3SelectionType === option.value;
                    const isExistingDisabled =
                      option.value === "existing" &&
                      Object.keys(s3values).length === 0;
                    return (
                      <TooltipProvider key={option.value}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge
                              variant={isActive ? "default" : "outline"}
                              className={cn(
                                "cursor-pointer px-4 py-2 text-sm font-medium transition-all duration-200",
                                "bg-surface",
                                "hover:bg-primary/10 hover:border-primary",
                                isActive &&
                                  "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
                                isExistingDisabled &&
                                  "opacity-50 cursor-not-allowed",
                              )}
                              onClick={() => {
                                if (!isExistingDisabled) {
                                  setS3SelectionType(
                                    option.value as "existing" | "new",
                                  );
                                }
                              }}
                            >
                              {option.label}
                            </Badge>
                          </TooltipTrigger>
                          {isExistingDisabled && (
                            <TooltipContent>
                              <p>No buckets mounted</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    );
                  })}
                </div>
              </div>

              {/* Existing S3 Bucket */}
              {s3SelectionType === "existing" && (
                <div className="animate-in fade-in-0 duration-200 px-4">
                  {Object.keys(s3values).length > 0 ? (
                    <DropDownMenu
                      formSelect={handleS3Buckets}
                      title="Select S3 Bucket"
                      menuOptions={s3values}
                      defaultOption={defaultOptionS3name}
                      className="bg-surface"
                    />
                  ) : (
                    <Alert variant="warning" className="mt-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-xs">
                        No existing S3 buckets are available. Please create a
                        bucket first using the link above.
                      </span>
                    </Alert>
                  )}
                </div>
              )}

              {/* New S3 Bucket */}
              {s3SelectionType === "new" && (
                <div className="space-y-4 animate-in fade-in-0 duration-200 px-4">
                  <Alert variant="default" className="mb-4">
                    <Cloud className="h-4 w-4" />
                    <span className="text-xs">
                      To create bucket go to{" "}
                      {storage.s3.console_url ? (
                        <Link
                          href={storage.s3.console_url}
                          target="_blank"
                          className="underline"
                        >
                          {storage.s3.console_url}
                        </Link>
                      ) : (
                        "the S3 console"
                      )}
                      .
                    </span>
                  </Alert>

                  <div className="space-y-2">
                    <Label htmlFor="s3-url">S3 URL</Label>
                    <Input
                      id="s3-url"
                      type="text"
                      value={s3UrlValue}
                      placeholder="S3 endpoint URL"
                      onChange={(e) => handleS3UrlChange(e.target.value)}
                      className="w-full bg-surface"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="s3-bucket">Bucket Name</Label>
                    <Input
                      id="s3-bucket"
                      type="text"
                      value={s3BucketValue}
                      placeholder="example-bucket"
                      onChange={(e) => handleS3BucketChange(e.target.value)}
                      className="w-full bg-surface"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="s3-access-key">Access Key</Label>
                    <div className="relative">
                      <Input
                        id="s3-access-key"
                        type={showAccessKey ? "text" : "password"}
                        value={s3AccessKeyValue}
                        placeholder="s3AccessKey"
                        onChange={(e) =>
                          handleS3AccessKeyChange(e.target.value)
                        }
                        className="w-full pr-10 bg-surface"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAccessKey(!showAccessKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-text"
                      >
                        {showAccessKey ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="s3-secret-key">Secret Key</Label>
                    <div className="relative">
                      <Input
                        id="s3-secret-key"
                        type={showSecretKey ? "text" : "password"}
                        value={s3SecretKeyValue}
                        placeholder="s3SecretKey"
                        onChange={(e) =>
                          handleS3SecretKeyChange(e.target.value)
                        }
                        className="w-full pr-10 bg-surface"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecretKey(!showSecretKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-text"
                      >
                        {showSecretKey ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </SectionContainer.Content>
        </SectionContainer>
      )}

      {/* Generic fields of the storage section (incl. delete-home) */}
      <GenericFieldBlock
        fields={standaloneFields}
        values={fieldValues}
        onChange={onFieldChange}
      />
    </div>
  );
}
