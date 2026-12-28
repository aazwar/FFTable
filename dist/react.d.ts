import type { ReactElement, Ref } from "react";
import type { FFTableComponent, FFTableSettings } from "./fftable.d.ts";

export interface FFTableProps {
    /**
     * The whole FFTable settings object — the same object FFTable() takes;
     * the callbacks it already carries are the events. A change to the
     * serializable settings remounts the grid; keep callbacks stable.
     */
    settings: FFTableSettings;
    /**
     * Receives the live component for imperative calls:
     * `ref.current.params.search = "…"; ref.current.doSearch();`
     */
    ref?: Ref<FFTableComponent>;
}

/**
 * The React island for FFTable: renders one placeholder div whose subtree
 * mount() owns — React never renders the table body. Client-only (the grid
 * fetches at runtime); keep it out of server-rendered HTML.
 */
declare function FFTable(props: FFTableProps): ReactElement | null;
export default FFTable;
