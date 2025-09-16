import Spinner from 'components/Spinner';
import type { CSSProperties, FC } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import type { PDFDocumentProxy } from 'react-pdf/node_modules/pdfjs-dist/types/src/display/api';

import { StyledPage, StyledPageIndicator, StyledPdfViewer } from './styled';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const PDF_PAGE_CLASS_NAME = '.react-pdf__Page';
const PDF_SCROLL_OBSERVER_ID = 'pdf-viewer-infinite-scroll-area';

export interface PdfViewerProps {
  pdfUrl: string;
  style?: CSSProperties;
  pdfWidth?: number;
}
type OnDocumentLoadSuccessType = ((pdf: PDFDocumentProxy) => void) | undefined;

const PdfViewer: FC<PdfViewerProps> = ({ pdfUrl, style, pdfWidth }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    setTotalPages(0);
  }, [pdfUrl]);

  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const options = {
      root: document.querySelector(`#${PDF_SCROLL_OBSERVER_ID}`),
      rootMargin: '0px',
      threshold: 0.2, // At least 20% of the page must be visible
    };

    let firstTimeRendered: boolean[];

    observer.current = new IntersectionObserver((entries) => {
      if (!firstTimeRendered) {
        firstTimeRendered = new Array(entries.length).fill(true);
      }
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          if (firstTimeRendered[index]) {
            firstTimeRendered[index] = false;
            return;
          }

          const newCurrentPage = (entry.target as HTMLElement).dataset.pageNumber as string;
          setCurrentPage(parseInt(newCurrentPage, 10));
        }
      });
    }, options);

    return () => {
      observer.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    const pages = document.querySelectorAll(PDF_PAGE_CLASS_NAME);
    pages.forEach((page) => {
      observer.current?.observe(page);
    });
  }, [observer, totalPages]);

  const onDocumentLoadSuccess: OnDocumentLoadSuccessType = ({ numPages }) => {
    setTotalPages(numPages);
    setCurrentPage(1);
  };

  return (
    <StyledPdfViewer style={style}>
      <div id={PDF_SCROLL_OBSERVER_ID} style={{ height: '100%', width: '100%' }}>
        <Document loading={<Spinner color='#038fde' />} file={pdfUrl} onLoadSuccess={onDocumentLoadSuccess}>
          {Array(totalPages)
            .fill(null)
            .map((_, index) => (
              <StyledPage key={`page_${index + 1}`}>
                <Page
                  width={pdfWidth}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                  loading={<Spinner color='#038fde' />}
                  key={`page_${index + 1}`}
                  pageNumber={index + 1}
                />
              </StyledPage>
            ))}
        </Document>
      </div>

      {totalPages > 0 && (
        <StyledPageIndicator>
          <div>{`${currentPage} of ${totalPages}`} </div>
        </StyledPageIndicator>
      )}
    </StyledPdfViewer>
  );
};

export default React.memo(PdfViewer);
