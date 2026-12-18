package com.ggym.dto;

import java.util.List;

/** Free guides (bulking, cutting, cardio) shown to every visitor. */
public final class ProgramDtos {

    private ProgramDtos() {}

    public record Stat(String label, String value) {}

    /** A meal or a session: heading, a short qualifier, and its contents. */
    public record Block(String heading, String meta, List<String> items) {}

    public record Program(
            String slug,
            String title,
            String marathiTitle,
            String summary,
            List<Stat> stats,
            List<Block> blocks,
            List<String> tips) {}

    public record ProgramSummary(String slug, String title, String marathiTitle, String summary) {}
}
