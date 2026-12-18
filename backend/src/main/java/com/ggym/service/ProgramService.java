package com.ggym.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.ggym.content.ProgramCatalog;
import com.ggym.dto.ProgramDtos.Program;
import com.ggym.dto.ProgramDtos.ProgramSummary;
import com.ggym.exception.ApiException;

@Service
public class ProgramService {

    public List<ProgramSummary> list() {
        return ProgramCatalog.PROGRAMS.stream()
                .map(p -> new ProgramSummary(p.slug(), p.title(), p.marathiTitle(), p.summary()))
                .toList();
    }

    public Program get(String slug) {
        return ProgramCatalog.PROGRAMS.stream()
                .filter(p -> p.slug().equalsIgnoreCase(slug))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("No guide called '" + slug + "'."));
    }
}
